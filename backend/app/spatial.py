"""Spatial data store & STRtree index for New Cairo building footprints."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from pyproj import Transformer
from shapely import make_valid, transform as shapely_transform
from shapely.geometry import Polygon, mapping, shape
from shapely.strtree import STRtree

from app.config import GEOJSON_PATH, NEIGHBOR_SEARCH_RADIUS_M

# Thread-safe coordinate transformers
_TO_UTM_TX = Transformer.from_crs("EPSG:4326", "EPSG:32636", always_xy=True)
_TO_WGS84_TX = Transformer.from_crs("EPSG:32636", "EPSG:4326", always_xy=True)


def to_utm_geom(geom: Polygon) -> Polygon:
    return shapely_transform(geom, lambda coords: np.column_stack(_TO_UTM_TX.transform(coords[:, 0], coords[:, 1])))


def to_wgs84_geom(geom: Polygon) -> Polygon:
    return shapely_transform(geom, lambda coords: np.column_stack(_TO_WGS84_TX.transform(coords[:, 0], coords[:, 1])))


@dataclass(slots=True)
class BuildingRecord:
    id: str
    height_m: float
    height_estimated: bool
    roof_area_m2: float
    centroid: list[float]  # [lon, lat]
    base_shading_factor: float
    source: str
    geom_wgs84: Polygon
    geom_utm: Polygon
    geojson_geom: dict[str, Any]


class SpatialStore:
    """In-memory building repository backed by Shapely STRtree in EPSG:32636."""

    def __init__(self) -> None:
        self.buildings: list[BuildingRecord] = []
        self.by_id: dict[str, BuildingRecord] = {}
        self.index_by_id: dict[str, int] = {}
        self.tree: STRtree | None = None
        self.region: str = "New Cairo (5th Settlement)"
        self.bounds: list[float] = [31.415, 29.980, 31.495, 30.045]

    def load(self, geojson_path: Path = GEOJSON_PATH) -> int:
        if not geojson_path.exists():
            raise FileNotFoundError(
                f"Preprocessed GeoJSON not found at {geojson_path}. "
                "Run `python scripts/preprocess_new_cairo.py --sample` first."
            )

        with geojson_path.open("r", encoding="utf-8") as f:
            data = json.load(f)

        meta = data.get("metadata", {})
        self.region = meta.get("region", self.region)
        if "bounds" in meta and len(meta["bounds"]) == 4:
            self.bounds = [float(x) for x in meta["bounds"]]

        records: list[BuildingRecord] = []
        geoms_utm: list[Polygon] = []

        for idx, feat in enumerate(data.get("features", [])):
            props = feat.get("properties", {})
            geom_raw = feat.get("geometry")
            if not geom_raw:
                continue

            geom_wgs84 = shape(geom_raw)
            if not geom_wgs84.is_valid:
                geom_wgs84 = make_valid(geom_wgs84)
            if geom_wgs84.geom_type != "Polygon" or geom_wgs84.is_empty:
                continue

            geom_utm = to_utm_geom(geom_wgs84)
            if not geom_utm.is_valid:
                geom_utm = make_valid(geom_utm)
            if geom_utm.geom_type != "Polygon" or geom_utm.is_empty:
                continue

            bid = str(props.get("id", f"NC-{idx + 1:05d}"))
            centroid = props.get("centroid")
            if not centroid or len(centroid) != 2:
                c = geom_wgs84.centroid
                centroid = [round(c.x, 6), round(c.y, 6)]

            rec = BuildingRecord(
                id=bid,
                height_m=float(props.get("height_m", 9.0)),
                height_estimated=bool(props.get("height_estimated", False)),
                roof_area_m2=float(props.get("roof_area_m2", round(geom_utm.area, 2))),
                centroid=[float(centroid[0]), float(centroid[1])],
                base_shading_factor=float(props.get("base_shading_factor", 0.0)),
                source=str(props.get("source", "unknown")),
                geom_wgs84=geom_wgs84,
                geom_utm=geom_utm,
                geojson_geom=geom_raw,
            )
            records.append(rec)
            geoms_utm.append(geom_utm)

        self.buildings = records
        self.by_id = {b.id: b for b in records}
        self.index_by_id = {b.id: i for i, b in enumerate(records)}
        self.tree = STRtree(geoms_utm) if geoms_utm else None

        if records and "bounds" not in meta:
            minx = min(b.geom_wgs84.bounds[0] for b in records)
            miny = min(b.geom_wgs84.bounds[1] for b in records)
            maxx = max(b.geom_wgs84.bounds[2] for b in records)
            maxy = max(b.geom_wgs84.bounds[3] for b in records)
            self.bounds = [round(minx, 6), round(miny, 6), round(maxx, 6), round(maxy, 6)]

        return len(records)

    @property
    def center(self) -> list[float]:
        return [
            round((self.bounds[0] + self.bounds[2]) / 2.0, 6),
            round((self.bounds[1] + self.bounds[3]) / 2.0, 6),
        ]

    def get_building(self, building_id: str) -> BuildingRecord | None:
        return self.by_id.get(building_id)

    def query_polygon(self, geojson_polygon: dict[str, Any]) -> list[BuildingRecord]:
        """Return all buildings whose footprint intersects the given EPSG:4326 GeoJSON polygon."""
        if self.tree is None:
            return []

        poly_wgs84 = shape(geojson_polygon)
        if not poly_wgs84.is_valid:
            poly_wgs84 = make_valid(poly_wgs84)
        if poly_wgs84.is_empty:
            return []

        poly_utm = to_utm_geom(poly_wgs84)
        candidate_indices = self.tree.query(poly_utm, predicate="intersects")
        return [self.buildings[int(i)] for i in candidate_indices]

    def get_neighbors(
        self,
        building_id: str,
        radius_m: float = NEIGHBOR_SEARCH_RADIUS_M,
    ) -> list[BuildingRecord]:
        """Return all neighboring buildings within `radius_m` (meters) of `building_id`."""
        if self.tree is None:
            return []
        target = self.by_id.get(building_id)
        if target is None:
            return []

        target_idx = self.index_by_id[building_id]
        search_geom = target.geom_utm.buffer(radius_m)
        candidate_indices = self.tree.query(search_geom, predicate="intersects")
        return [self.buildings[int(i)] for i in candidate_indices if int(i) != target_idx]

    @staticmethod
    def polygon_utm_to_wgs84_coords(poly_utm: Polygon) -> list[list[float]]:
        poly_wgs84 = to_wgs84_geom(poly_utm)
        coords = mapping(poly_wgs84)["coordinates"][0]
        return [[round(float(x), 7), round(float(y), 7)] for x, y in coords]


# Singleton store used by FastAPI
spatial_store = SpatialStore()
