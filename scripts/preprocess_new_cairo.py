#!/usr/bin/env python3
"""
Preprocess Greater Cairo 3D building footprints for Sun_Catcher (New Cairo pilot).

Modes:
  1. Default (GlobalBuildingAtlas shapefiles in data/raw/):
     Reads 1.shp / 2.shp (EPSG:3857) with bbox filtering, clips to New Cairo,
     computes metric roof area & neighbor shading in EPSG:32636, exports EPSG:4326 GeoJSON.
  2. --osm:
     Fetches real New Cairo / 5th Settlement building footprints from OpenStreetMap
     (Overpass API) so the app has real Cairo geometry while the 3.1 GB shapefiles download.
  3. --sample:
     Generates a deterministic, realistic New Cairo dataset around GUC & 5th Settlement
     for offline development/testing.

Usage:
  python scripts/preprocess_new_cairo.py
  python scripts/preprocess_new_cairo.py --osm
  python scripts/preprocess_new_cairo.py --sample
"""

from __future__ import annotations

import argparse
import json
import math
import time
from pathlib import Path
from typing import Any

import geopandas as gpd
import httpx
import numpy as np
from pyproj import Transformer
from shapely import make_valid
from shapely.affinity import translate
from shapely.geometry import Polygon, box, mapping
from shapely.strtree import STRtree

# Default focused pilot clip: GUC Campus & surrounding 5th Settlement (~3.5 km x 3 km)
DEFAULT_BBOX = (31.425, 29.978, 31.460, 30.006)  # (min_lon, min_lat, max_lon, max_lat)
OSM_BBOX = (31.425, 29.982, 31.475, 30.025)

CAIRO_LAT_DEG = 30.01
NEIGHBOR_SEARCH_RADIUS_M = 60.0
MIN_ROOF_AREA_M2 = 25.0
MIN_VALID_HEIGHT_M = 3.0
FLOORED_ONE_STORY_HEIGHT_M = 3.5  # 1-floor fallback for sub-3m monocular height artifacts
DEFAULT_HEIGHT_M = 9.0

# Representative seasonal solar declinations (degrees): Summer, Equinox, Winter
SEASONAL_DECLINATIONS_DEG = [23.44, 0.0, -23.44]
REPRESENTATIVE_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17]


def solar_position_cairo(hour: float, decl_deg: float, lat_deg: float = CAIRO_LAT_DEG) -> tuple[float, float]:
    """Return (altitude_rad, azimuth_rad) for Cairo at solar hour (0-24). Azimuth: 0=N, pi/2=E, pi=S, 3pi/2=W."""
    lat = math.radians(lat_deg)
    decl = math.radians(decl_deg)
    hour_angle = math.radians(15.0 * (hour - 12.0))

    sin_alt = math.sin(lat) * math.sin(decl) + math.cos(lat) * math.cos(decl) * math.cos(hour_angle)
    sin_alt = max(-1.0, min(1.0, sin_alt))
    alt = math.asin(sin_alt)

    cos_alt = math.cos(alt)
    if cos_alt < 1e-6:
        return alt, math.pi

    cos_az = (math.sin(decl) - math.sin(alt) * math.sin(lat)) / (cos_alt * math.cos(lat))
    cos_az = max(-1.0, min(1.0, cos_az))
    az = math.acos(cos_az)
    if hour_angle > 0:
        az = 2.0 * math.pi - az
    return alt, az


def precompute_sun_vectors() -> list[tuple[float, float, float]]:
    """Precompute (dx_per_m, dy_per_m, weight) for shadow projection across representative hours & seasons."""
    vectors: list[tuple[float, float, float]] = []
    for decl in SEASONAL_DECLINATIONS_DEG:
        for hr in REPRESENTATIVE_HOURS:
            alt, az = solar_position_cairo(float(hr), decl)
            if alt <= math.radians(6.0):
                continue
            shadow_az = az + math.pi  # shadow falls opposite sun
            len_per_m = 1.0 / math.tan(alt)
            # Cap extreme grazing shadow lengths to search radius
            len_per_m = min(len_per_m, 6.0)
            dx = len_per_m * math.sin(shadow_az)
            dy = len_per_m * math.cos(shadow_az)
            weight = math.sin(alt)  # weight by solar intensity (higher sun = more irradiance)
            vectors.append((dx, dy, weight))
    return vectors


def compute_base_shading_factors(geoms_utm: list[Polygon], heights: list[float]) -> list[float]:
    """Compute annual-average neighbor shading loss factor (0.0 - 0.85) for each roof in EPSG:32636."""
    n = len(geoms_utm)
    if n == 0:
        return []

    tree = STRtree(geoms_utm)
    sun_vectors = precompute_sun_vectors()
    total_weight = sum(w for _, _, w in sun_vectors)
    shading_factors: list[float] = [0.0] * n

    for idx in range(n):
        target = geoms_utm[idx]
        h_target = heights[idx]
        area = target.area
        if area <= 0:
            continue

        # Find nearby neighbors within search radius
        search_box = target.buffer(NEIGHBOR_SEARCH_RADIUS_M)
        candidate_indices = tree.query(search_box)

        taller_neighbors: list[tuple[Polygon, float]] = []
        for nb_idx in candidate_indices:
            if nb_idx == idx:
                continue
            dh = heights[nb_idx] - h_target
            if dh > 1.5:
                taller_neighbors.append((geoms_utm[nb_idx], dh))

        if not taller_neighbors:
            shading_factors[idx] = 0.0
            continue

        weighted_shaded_sum = 0.0
        for dx_per_m, dy_per_m, weight in sun_vectors:
            # Accumulate shaded fraction for this sun angle (bounded at 1.0)
            shaded_area = 0.0
            for nb_poly, dh in taller_neighbors:
                dx = dx_per_m * dh
                dy = dy_per_m * dh
                # Translate neighbor roof along shadow vector as fast LoD1 shadow footprint
                shifted = translate(nb_poly, xoff=dx, yoff=dy)
                if not shifted.intersects(target):
                    continue
                inter = target.intersection(shifted)
                if not inter.is_empty:
                    shaded_area += inter.area
                    if shaded_area >= area:
                        shaded_area = area
                        break
            weighted_shaded_sum += weight * (shaded_area / area)

        factor = weighted_shaded_sum / total_weight if total_weight > 0 else 0.0
        shading_factors[idx] = round(min(0.85, max(0.0, factor)), 4)

    return shading_factors


def find_height_column(columns: list[str]) -> str | None:
    candidates = ["height", "Height", "HEIGHT", "height_m", "h", "H", "z", "Z", "elev", "bld_h"]
    for c in candidates:
        if c in columns:
            return c
    for c in columns:
        if "height" in c.lower():
            return c
    return None


def load_from_shapefiles(raw_dir: Path, bbox_4326: tuple[float, float, float, float]) -> gpd.GeoDataFrame:
    shp_files = sorted(
        p for p in raw_dir.rglob("*.shp")
        if "border" not in p.stem.lower()
    )
    if not shp_files:
        raise FileNotFoundError(f"No building .shp files found in {raw_dir}")

    # Convert EPSG:4326 bbox to EPSG:3857 for fast spatial filtering during read
    to_3857 = Transformer.from_crs("EPSG:4326", "EPSG:3857", always_xy=True)
    minx, miny = to_3857.transform(bbox_4326[0], bbox_4326[1])
    maxx, maxy = to_3857.transform(bbox_4326[2], bbox_4326[3])
    bbox_3857 = (minx, miny, maxx, maxy)

    frames: list[gpd.GeoDataFrame] = []
    for shp in shp_files:
        print(f"Reading {shp.name} within New Cairo bbox...")
        gdf = gpd.read_file(shp, bbox=bbox_3857)
        if gdf.empty:
            continue
        if gdf.crs is None:
            gdf = gdf.set_crs("EPSG:3857")
        h_col = find_height_column(list(gdf.columns))
        if h_col:
            gdf["height_raw"] = gdf[h_col]
        else:
            gdf["height_raw"] = np.nan
        gdf["source"] = f"GlobalBuildingAtlas:{shp.name}"
        if "id" in gdf.columns:
            gdf["orig_id"] = gdf["id"].astype(str)
        else:
            gdf["orig_id"] = ""
        frames.append(gdf[["geometry", "height_raw", "source", "orig_id"]])

    if not frames:
        raise ValueError("Shapefiles loaded, but zero buildings fell inside the requested New Cairo bbox.")

    combined = gpd.GeoDataFrame(
        gpd.pd.concat(frames, ignore_index=True),
        crs=frames[0].crs,
    )
    # Deduplicate buildings in the ~190m overlap strip at 30 deg N between 1.shp and 2.shp
    has_ids = combined["orig_id"].str.len() > 0
    if has_ids.any():
        before = len(combined)
        combined = combined.drop_duplicates(subset=["orig_id"], keep="first").reset_index(drop=True)
        dropped = before - len(combined)
        if dropped > 0:
            print(f"Deduplicated {dropped} overlapping buildings along 30°N boundary.")
    return combined


def load_from_osm(bbox_4326: tuple[float, float, float, float]) -> gpd.GeoDataFrame:
    """Fetch real New Cairo / 5th Settlement buildings from OpenStreetMap Overpass API."""
    min_lon, min_lat, max_lon, max_lat = bbox_4326
    query = f"""
    [out:json][timeout:60];
    (
      way["building"]({min_lat},{min_lon},{max_lat},{max_lon});
    );
    out body;
    >;
    out skel qt;
    """
    endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
    ]
    data: dict[str, Any] | None = None
    last_err: Exception | None = None
    headers = {
        "User-Agent": "Sun_Catcher_GIW2026/0.1 (geospatial hackathon project)",
        "Accept": "application/json",
    }
    for url in endpoints:
        try:
            print(f"Querying OpenStreetMap Overpass ({url}) for New Cairo buildings...")
            resp = httpx.post(url, data={"data": query}, headers=headers, timeout=75.0)
            resp.raise_for_status()
            data = resp.json()
            break
        except Exception as exc:
            last_err = exc
            print(f"  Overpass endpoint failed ({exc}), trying next...")

    if data is None:
        raise RuntimeError(f"All Overpass endpoints failed: {last_err}")

    nodes: dict[int, tuple[float, float]] = {}
    ways: list[dict[str, Any]] = []
    for el in data.get("elements", []):
        if el.get("type") == "node":
            nodes[el["id"]] = (el["lon"], el["lat"])
        elif el.get("type") == "way":
            ways.append(el)

    rng = np.random.default_rng(2026)
    records: list[dict[str, Any]] = []
    for way in ways:
        nds = way.get("nodes", [])
        coords = [nodes[nid] for nid in nds if nid in nodes]
        if len(coords) < 4:
            continue
        if coords[0] != coords[-1]:
            coords.append(coords[0])
        poly = Polygon(coords)
        if not poly.is_valid:
            poly = make_valid(poly)
        if poly.is_empty:
            continue

        tags = way.get("tags", {})
        height_val: float | None = None
        if "height" in tags:
            try:
                height_val = float(str(tags["height"]).replace("m", "").strip().split()[0])
            except ValueError:
                height_val = None
        elif "building:levels" in tags:
            try:
                levels = float(str(tags["building:levels"]).strip().split()[0])
                height_val = levels * 3.2
            except ValueError:
                height_val = None

        # If OSM lacks height, assign realistic New Cairo heights by building type
        if height_val is None or height_val <= 0:
            btype = str(tags.get("building", "yes")).lower()
            if btype in {"house", "detached", "villa"}:
                height_val = float(rng.choice([6.5, 9.5, 10.0]))
            elif btype in {"apartments", "residential"}:
                height_val = float(rng.choice([12.8, 16.0, 19.2]))
            elif btype in {"university", "commercial", "office", "retail"}:
                height_val = float(rng.choice([12.0, 15.0, 18.0, 22.0]))
            else:
                height_val = np.nan  # handled by standard pipeline default + height_estimated flag

        records.append({
            "geometry": poly,
            "height_raw": height_val,
            "source": "OSM:NewCairo",
        })

    if not records:
        raise RuntimeError("Overpass returned zero valid building polygons.")

    print(f"Fetched {len(records)} real OSM building footprints in New Cairo.")
    return gpd.GeoDataFrame(records, crs="EPSG:4326")


def generate_sample_new_cairo() -> gpd.GeoDataFrame:
    """Generate a deterministic, realistic New Cairo (5th Settlement / GUC) building dataset."""
    rng = np.random.default_rng(42)
    to_utm = Transformer.from_crs("EPSG:4326", "EPSG:32636", always_xy=True)

    # Anchor neighborhoods around GUC & 5th Settlement
    clusters = [
        # (name, center_lon, center_lat, rows, cols, spacing_x, spacing_y, w_range, d_range, h_choices)
        ("GUC_Campus", 31.4418, 29.9868, 5, 6, 48, 42, (22, 34), (16, 26), [12.0, 15.5, 19.0]),
        ("Fifth_Settlement_Villas", 31.4340, 29.9960, 12, 12, 26, 24, (11, 17), (10, 15), [6.5, 9.5, 10.5]),
        ("Narges_Residential", 31.4520, 30.0020, 14, 12, 30, 28, (14, 21), (12, 18), [12.8, 16.0, 19.2, 22.4]),
        ("Teseen_Commercial", 31.4640, 30.0150, 8, 10, 42, 38, (18, 30), (14, 24), [16.0, 22.0, 28.0, 34.0]),
        ("Katameya_Compound", 31.4260, 30.0080, 10, 10, 28, 26, (12, 18), (11, 16), [7.0, 9.5, 12.8]),
    ]

    records: list[dict[str, Any]] = []
    for _, clon, clat, rows, cols, sx, sy, w_rng, d_rng, h_choices in clusters:
        cx, cy = to_utm.transform(clon, clat)
        for r in range(rows):
            for c in range(cols):
                if rng.random() < 0.12:
                    continue  # leave parks/streets/courtyards
                bx = cx + (c - cols / 2.0) * sx + rng.uniform(-3.0, 3.0)
                by = cy + (r - rows / 2.0) * sy + rng.uniform(-3.0, 3.0)
                w = rng.uniform(*w_rng)
                d = rng.uniform(*d_rng)
                poly = box(bx - w / 2, by - d / 2, bx + w / 2, by + d / 2)
                h = float(rng.choice(h_choices))
                records.append({
                    "geometry": poly,
                    "height_raw": h,
                    "source": "Sample:NewCairo",
                })

    print(f"Generated {len(records)} deterministic New Cairo buildings.")
    return gpd.GeoDataFrame(records, crs="EPSG:32636")


def round_coords(obj: Any, decimals: int = 6) -> Any:
    if isinstance(obj, float):
        return round(obj, decimals)
    if isinstance(obj, (list, tuple)):
        return [round_coords(x, decimals) for x in obj]
    if isinstance(obj, dict):
        return {k: round_coords(v, decimals) for k, v in obj.items()}
    return obj


def process_and_export(gdf: gpd.GeoDataFrame, output_path: Path, max_buildings: int | None = None) -> None:
    t0 = time.perf_counter()

    # 1. Reproject to EPSG:32636 for metric geometry & shading math
    gdf_utm = gdf.to_crs("EPSG:32636").copy()

    # 2. Clean invalid geometries & explode MultiPolygons
    gdf_utm["geometry"] = gdf_utm["geometry"].apply(
        lambda g: make_valid(g) if (g is not None and not g.is_valid) else g
    )
    gdf_utm = gdf_utm[gdf_utm["geometry"].notna() & ~gdf_utm["geometry"].is_empty]
    gdf_utm = gdf_utm.explode(index_parts=False).reset_index(drop=True)
    gdf_utm = gdf_utm[gdf_utm.geometry.geom_type == "Polygon"].copy()

    # Simplify slightly (0.15m tolerance) to keep GeoJSON compact & snappy
    gdf_utm["geometry"] = gdf_utm["geometry"].simplify(0.15, preserve_topology=True)
    gdf_utm = gdf_utm[gdf_utm.geometry.geom_type == "Polygon"].copy()

    # 3. Compute metric roof area & filter degenerate footprints
    gdf_utm["roof_area_m2"] = gdf_utm.geometry.area
    gdf_utm = gdf_utm[gdf_utm["roof_area_m2"] >= MIN_ROOF_AREA_M2].reset_index(drop=True)

    if max_buildings and len(gdf_utm) > max_buildings:
        gdf_utm = gdf_utm.iloc[:max_buildings].copy()

    # 4. Normalize heights (floor sub-3m monocular artifacts to 1 floor = 3.5m)
    heights: list[float] = []
    height_estimated: list[bool] = []
    for raw_h in gdf_utm["height_raw"]:
        try:
            val = float(raw_h)
            if math.isnan(val) or val <= 0.0:
                heights.append(DEFAULT_HEIGHT_M)
                height_estimated.append(True)
            elif val < MIN_VALID_HEIGHT_M:
                heights.append(FLOORED_ONE_STORY_HEIGHT_M)
                height_estimated.append(True)
            else:
                heights.append(round(val, 2))
                height_estimated.append(False)
        except (TypeError, ValueError):
            heights.append(DEFAULT_HEIGHT_M)
            height_estimated.append(True)

    gdf_utm["height_m"] = heights
    gdf_utm["height_estimated"] = height_estimated

    # 5. Precompute neighbor shading factor in EPSG:32636
    print(f"Computing neighbor shading for {len(gdf_utm)} buildings in EPSG:32636...")
    geoms_utm = list(gdf_utm.geometry)
    shading_factors = compute_base_shading_factors(geoms_utm, heights)
    gdf_utm["base_shading_factor"] = shading_factors

    # 6. Reproject to EPSG:4326 for web delivery & MapLibre GL JS
    gdf_4326 = gdf_utm.to_crs("EPSG:4326")
    centroids_4326 = gdf_utm.geometry.centroid.to_crs("EPSG:4326")

    features: list[dict[str, Any]] = []
    for idx, row in gdf_4326.iterrows():
        c = centroids_4326.iloc[idx]
        bid = f"NC-{idx + 1:05d}"
        geom_dict = round_coords(mapping(row.geometry), 6)
        features.append({
            "type": "Feature",
            "properties": {
                "id": bid,
                "height_m": float(row["height_m"]),
                "height_estimated": bool(row["height_estimated"]),
                "roof_area_m2": round(float(row["roof_area_m2"]), 2),
                "centroid": [round(float(c.x), 6), round(float(c.y), 6)],
                "base_shading_factor": float(row["base_shading_factor"]),
                "source": str(row["source"]),
            },
            "geometry": geom_dict,
        })

    bounds = [round(float(v), 6) for v in gdf_4326.total_bounds]  # [minx, miny, maxx, maxy]
    geojson = {
        "type": "FeatureCollection",
        "metadata": {
            "region": "New Cairo (5th Settlement)",
            "building_count": len(features),
            "bounds": bounds,
            "crs": "EPSG:4326",
        },
        "features": features,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(geojson, f, separators=(",", ":"))

    size_mb = output_path.stat().st_size / (1024 * 1024)
    elapsed = time.perf_counter() - t0
    print(f"Exported {len(features)} buildings to {output_path} ({size_mb:.2f} MB) in {elapsed:.2f}s.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Preprocess New Cairo 3D buildings for Sun_Catcher.")
    parser.add_argument("--raw-dir", type=Path, default=Path("data/raw"), help="Directory containing GlobalBuildingAtlas shapefiles.")
    parser.add_argument("--output", type=Path, default=Path("data/processed/new_cairo_buildings.geojson"), help="Output GeoJSON path.")
    parser.add_argument("--bbox", nargs=4, type=float, default=list(DEFAULT_BBOX), metavar=("MIN_LON", "MIN_LAT", "MAX_LON", "MAX_LAT"))
    parser.add_argument("--osm", action="store_true", help="Fetch real New Cairo footprints from OpenStreetMap Overpass API.")
    parser.add_argument("--sample", action="store_true", help="Generate deterministic New Cairo sample buildings.")
    parser.add_argument("--max-buildings", type=int, default=None, help="Optional cap on exported buildings.")
    args = parser.parse_args()

    bbox = tuple(args.bbox)
    if args.sample:
        gdf = generate_sample_new_cairo()
    elif args.osm:
        osm_bbox = bbox if args.bbox != list(DEFAULT_BBOX) else OSM_BBOX
        gdf = load_from_osm(osm_bbox)
    else:
        if args.raw_dir.exists() and any(args.raw_dir.rglob("*.shp")):
            gdf = load_from_shapefiles(args.raw_dir, bbox)
        else:
            print(f"No shapefiles found in {args.raw_dir}. Trying --osm fallback (use --sample for offline)...")
            try:
                gdf = load_from_osm(OSM_BBOX)
            except Exception as exc:
                print(f"OSM fallback failed ({exc}); using --sample generator.")
                gdf = generate_sample_new_cairo()

    process_and_export(gdf, args.output, max_buildings=args.max_buildings)


if __name__ == "__main__":
    main()
