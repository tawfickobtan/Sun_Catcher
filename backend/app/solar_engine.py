"""
Deterministic Solar Placement, Neighbor Shading & Energy Yield Engine.
All geometry calculations run in metric EPSG:32636 (UTM zone 36N) and are
reprojected to EPSG:4326 for MapLibre / Three.js rendering.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from shapely.affinity import rotate, translate
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

from app.config import (
    CAIRO_LAT_DEG,
    DAYS_PER_YEAR,
    DEFAULT_DUST_LOSS_FACTOR,
    DEFAULT_PANEL_AZIMUTH_DEG,
    DEFAULT_PANEL_TILT_DEG,
    DEFAULT_USABLE_ROOF_RATIO,
    HIGH_TEMP_LOSS_FACTOR,
    INVERTER_WIRING_EFFICIENCY,
    MAX_PANEL_SHADE_THRESHOLD,
    PANEL_COL_GAP_M,
    PANEL_LENGTH_M,
    PANEL_WATTAGE_KW,
    PANEL_WIDTH_M,
    PEAK_SUN_HOURS_PER_DAY,
    REPRESENTATIVE_HOURS,
    ROOF_SETBACK_FALLBACK_M,
    ROOF_SETBACK_M,
    ROW_SPACING_M,
)
from app.models import HourlySunExposure, PanelGeometry
from app.spatial import BuildingRecord, SpatialStore


@dataclass(slots=True)
class SolarAnalysisResult:
    usable_roof_area_m2: float
    shading_loss_factor: float
    panel_count: int
    capacity_kw: float
    effective_pr: float
    annual_generation_kwh: float
    panels: list[PanelGeometry]
    hourly_exposure: list[HourlySunExposure]


def solar_position(
    hour: float,
    declination_deg: float = 0.0,
    lat_deg: float = CAIRO_LAT_DEG,
) -> tuple[float, float]:
    """
    Compute solar (altitude_deg, azimuth_deg) for Cairo.
    Azimuth convention: 0=North, 90=East, 180=South, 270=West.
    """
    lat = math.radians(lat_deg)
    decl = math.radians(declination_deg)
    hour_angle = math.radians(15.0 * (hour - 12.0))

    sin_alt = math.sin(lat) * math.sin(decl) + math.cos(lat) * math.cos(decl) * math.cos(hour_angle)
    sin_alt = max(-1.0, min(1.0, sin_alt))
    alt = math.asin(sin_alt)

    cos_alt = math.cos(alt)
    if cos_alt < 1e-6:
        return math.degrees(alt), 180.0

    cos_az = (math.sin(decl) - math.sin(alt) * math.sin(lat)) / (cos_alt * math.cos(lat))
    cos_az = max(-1.0, min(1.0, cos_az))
    az = math.acos(cos_az)
    if hour_angle > 0:
        az = 2.0 * math.pi - az

    return math.degrees(alt), math.degrees(az)


def _shadow_polygon_for_hour(
    neighbors: list[BuildingRecord],
    target_height: float,
    alt_deg: float,
    az_deg: float,
) -> Polygon | None:
    """Build combined shadow footprint cast onto the target roof plane (z = target_height)."""
    if alt_deg <= 5.0 or not neighbors:
        return None

    shadow_az_rad = math.radians((az_deg + 180.0) % 360.0)
    len_per_m = min(1.0 / math.tan(math.radians(alt_deg)), 6.0)
    dx_unit = len_per_m * math.sin(shadow_az_rad)
    dy_unit = len_per_m * math.cos(shadow_az_rad)

    shadow_polys: list[Polygon] = []
    for nb in neighbors:
        dh = nb.height_m - target_height
        if dh <= 1.0:
            continue
        dx = dx_unit * dh
        dy = dy_unit * dh
        # Convex hull of neighbor base and shifted top approximates extruded shadow volume
        shifted = translate(nb.geom_utm, xoff=dx, yoff=dy)
        shadow_polys.append(nb.geom_utm.union(shifted).convex_hull)

    if not shadow_polys:
        return None
    return unary_union(shadow_polys)


def compute_hourly_shading(
    target_poly_utm: Polygon,
    target_height: float,
    neighbors: list[BuildingRecord],
    declination_deg: float = 0.0,
) -> tuple[list[HourlySunExposure], list[tuple[Polygon | None, float]], float]:
    """
    Compute hourly sun exposure (08:00-17:00) for a roof polygon in EPSG:32636.
    Returns:
      - hourly_exposure list
      - list of (shadow_poly, weight) for per-panel shade scoring
      - weighted average shading_loss_factor (0.0 - 0.85)
    """
    area = target_poly_utm.area
    hourly: list[HourlySunExposure] = []
    weighted_shadows: list[tuple[Polygon | None, float]] = []

    weighted_shade_sum = 0.0
    total_weight = 0.0

    for hr in REPRESENTATIVE_HOURS:
        alt_deg, az_deg = solar_position(float(hr), declination_deg=declination_deg)
        shadow_poly = _shadow_polygon_for_hour(neighbors, target_height, alt_deg, az_deg)

        if shadow_poly is not None and area > 0 and shadow_poly.intersects(target_poly_utm):
            shaded_area = target_poly_utm.intersection(shadow_poly).area
            shaded_frac = min(1.0, max(0.0, shaded_area / area))
        else:
            shaded_frac = 0.0

        weight = max(0.0, math.sin(math.radians(max(0.0, alt_deg))))
        weighted_shade_sum += weight * shaded_frac
        total_weight += weight
        weighted_shadows.append((shadow_poly, weight))

        hourly.append(
            HourlySunExposure(
                hour=hr,
                sun_altitude_deg=round(alt_deg, 1),
                sun_azimuth_deg=round(az_deg, 1),
                shaded_fraction=round(shaded_frac, 3),
                exposure_pct=round((1.0 - shaded_frac) * 100.0, 1),
            )
        )

    avg_shading = (weighted_shade_sum / total_weight) if total_weight > 0 else 0.0
    avg_shading = round(min(0.85, max(0.0, avg_shading)), 4)
    return hourly, weighted_shadows, avg_shading


def compute_roof_incidence_factor(
    roof_type: str = "flat",
    roof_tilt_deg: float = DEFAULT_PANEL_TILT_DEG,
    roof_azimuth_deg: float = DEFAULT_PANEL_AZIMUTH_DEG,
) -> float:
    """
    Returns an irradiance multiplier relative to optimal Cairo orientation (28 deg tilt, 180 deg South).
    Flat roofs always use optimal tilted racks (factor = 1.0).
    Sloped roofs penalize off-south azimuth and extreme tilt angles realistically.
    """
    if roof_type == "flat":
        return 1.0

    # Deviation from optimal tilt (28 deg) and optimal azimuth (180 deg South)
    tilt_diff_rad = math.radians(abs(roof_tilt_deg - DEFAULT_PANEL_TILT_DEG))
    az_diff = abs(((roof_azimuth_deg - 180.0 + 180.0) % 360.0) - 180.0)
    az_diff_rad = math.radians(az_diff)

    # Cosine-inspired empirical PVGIS incidence curve for ~30 deg N
    tilt_factor = max(0.78, math.cos(tilt_diff_rad * 0.7))
    # North-facing steep roofs suffer more than flat/shallow roofs
    tilt_severity = min(1.0, roof_tilt_deg / 35.0)
    az_factor = 1.0 - (0.28 * tilt_severity * (1.0 - math.cos(az_diff_rad)) / 2.0)

    return round(max(0.55, min(1.03, tilt_factor * az_factor)), 4)


def compute_effective_pr(dust_factor: float = DEFAULT_DUST_LOSS_FACTOR) -> float:
    """Effective Performance Ratio incorporating inverter, Cairo dust/soiling, and heat losses."""
    pr = INVERTER_WIRING_EFFICIENCY * (1.0 - dust_factor) * (1.0 - HIGH_TEMP_LOSS_FACTOR)
    return round(max(0.35, min(0.90, pr)), 4)


def pack_solar_panels(
    roof_poly_utm: Polygon,
    weighted_shadows: list[tuple[Polygon | None, float]],
    usable_ratio: float = DEFAULT_USABLE_ROOF_RATIO,
    roof_type: str = "flat",
    roof_tilt_deg: float = DEFAULT_PANEL_TILT_DEG,
    roof_azimuth_deg: float = DEFAULT_PANEL_AZIMUTH_DEG,
    include_geometries: bool = True,
) -> tuple[list[PanelGeometry], int, float]:
    """
    4-Step Geometric Panel Packing in EPSG:32636:
      1. Inset roof by 1.0m (fallback 0.5m) for parapet & maintenance clearance.
      2. Generate oriented grid of 550W panels (2.28m x 1.13m) with row spacing.
      3. Clip strictly inside inset roof, score each panel's daylight shading,
         drop heavily shaded slots, and cap count by Cairo usable_ratio.
      4. Reproject placed panels back to EPSG:4326.
    """
    # Step 1: Roof setback
    inset = roof_poly_utm.buffer(-ROOF_SETBACK_M)
    if inset.is_empty or inset.area < (PANEL_LENGTH_M * PANEL_WIDTH_M):
        inset = roof_poly_utm.buffer(-ROOF_SETBACK_FALLBACK_M)
    if inset.is_empty or inset.area < (PANEL_LENGTH_M * PANEL_WIDTH_M):
        return [], 0, 0.0

    usable_area = round(inset.area * usable_ratio, 2)

    # Step 2: Oriented panel grid
    panel_azimuth = DEFAULT_PANEL_AZIMUTH_DEG if roof_type == "flat" else roof_azimuth_deg
    panel_tilt = DEFAULT_PANEL_TILT_DEG if roof_type == "flat" else roof_tilt_deg
    # Rotate roof into panel-aligned frame (0 deg = panels facing South along -Y)
    rot_deg = panel_azimuth - 180.0
    origin = roof_poly_utm.centroid
    aligned_inset = rotate(inset, rot_deg, origin=origin) if abs(rot_deg) > 0.5 else inset

    minx, miny, maxx, maxy = aligned_inset.bounds
    # Projected horizontal footprint of tilted panel
    panel_horiz_depth = PANEL_WIDTH_M * math.cos(math.radians(panel_tilt))
    # On sloped roofs, panels sit flush so no inter-row self-shading gap is needed
    row_gap = ROW_SPACING_M if roof_type == "flat" else 0.15
    step_x = PANEL_LENGTH_M + PANEL_COL_GAP_M
    step_y = panel_horiz_depth + row_gap

    # Center grid nicely inside bounding box
    width_span = maxx - minx
    height_span = maxy - miny
    n_cols = int(math.floor((width_span + PANEL_COL_GAP_M) / step_x))
    n_rows = int(math.floor((height_span + row_gap) / step_y))
    if n_cols <= 0 or n_rows <= 0:
        return [], 0, usable_area

    start_x = minx + (width_span - (n_cols * step_x - PANEL_COL_GAP_M)) / 2.0
    start_y = miny + (height_span - (n_rows * step_y - row_gap)) / 2.0

    total_weight = sum(w for _, w in weighted_shadows) or 1.0
    candidates: list[tuple[float, Polygon]] = []

    for r in range(n_rows):
        y0 = start_y + r * step_y
        y1 = y0 + panel_horiz_depth
        for c in range(n_cols):
            x0 = start_x + c * step_x
            x1 = x0 + PANEL_LENGTH_M
            cand_aligned = box(x0, y0, x1, y1)
            # Step 3a: Strict containment inside inset roof
            if not aligned_inset.contains(cand_aligned):
                continue

            cand_utm = (
                rotate(cand_aligned, -rot_deg, origin=origin)
                if abs(rot_deg) > 0.5
                else cand_aligned
            )

            # Step 3b: Per-panel shading score across daylight hours
            panel_shade = 0.0
            if weighted_shadows:
                p_area = cand_utm.area
                w_sum = 0.0
                for sh_poly, weight in weighted_shadows:
                    if sh_poly is not None and sh_poly.intersects(cand_utm):
                        w_sum += weight * (cand_utm.intersection(sh_poly).area / p_area)
                panel_shade = w_sum / total_weight

            if panel_shade <= MAX_PANEL_SHADE_THRESHOLD:
                candidates.append((panel_shade, cand_utm))

    if not candidates:
        return [], 0, usable_area

    # Step 3c: Apply Cairo obstacle/usable-area factor by selecting least-shaded slots first
    candidates.sort(key=lambda item: item[0])
    max_usable_count = max(1, int(round(len(candidates) * usable_ratio)))
    selected = candidates[:max_usable_count]

    # Step 4: Reproject placed panels to EPSG:4326 when requested
    panel_geoms: list[PanelGeometry] = []
    if include_geometries:
        for shade_frac, poly_utm in selected:
            coords = SpatialStore.polygon_utm_to_wgs84_coords(poly_utm)
            panel_geoms.append(
                PanelGeometry(
                    coordinates=coords,
                    tilt_deg=round(panel_tilt, 1),
                    azimuth_deg=round(panel_azimuth, 1),
                    shaded_fraction=round(shade_frac, 3),
                )
            )

    return panel_geoms, len(selected), usable_area


def analyze_building_solar(
    building: BuildingRecord,
    neighbors: list[BuildingRecord],
    dust_factor: float = DEFAULT_DUST_LOSS_FACTOR,
    usable_ratio: float = DEFAULT_USABLE_ROOF_RATIO,
    roof_type: str = "flat",
    roof_tilt_deg: float = DEFAULT_PANEL_TILT_DEG,
    roof_azimuth_deg: float = DEFAULT_PANEL_AZIMUTH_DEG,
    include_panel_geometries: bool = True,
    use_precomputed_shading_fast: bool = False,
) -> SolarAnalysisResult:
    """
    Full solar analysis for one building.
    In fast district mode (`use_precomputed_shading_fast=True`), uses precomputed
    `base_shading_factor` and lightweight packing without full hourly shadow unions.
    """
    if use_precomputed_shading_fast:
        shading_loss = building.base_shading_factor
        hourly_exposure: list[HourlySunExposure] = []
        weighted_shadows: list[tuple[Polygon | None, float]] = []
    else:
        hourly_exposure, weighted_shadows, shading_loss = compute_hourly_shading(
            building.geom_utm,
            building.height_m,
            neighbors,
        )

    panels, panel_count, usable_area = pack_solar_panels(
        roof_poly_utm=building.geom_utm,
        weighted_shadows=weighted_shadows,
        usable_ratio=usable_ratio,
        roof_type=roof_type,
        roof_tilt_deg=roof_tilt_deg,
        roof_azimuth_deg=roof_azimuth_deg,
        include_geometries=include_panel_geometries,
    )

    capacity_kw = round(panel_count * PANEL_WATTAGE_KW, 2)
    effective_pr = compute_effective_pr(dust_factor=dust_factor)
    incidence_factor = compute_roof_incidence_factor(
        roof_type=roof_type,
        roof_tilt_deg=roof_tilt_deg,
        roof_azimuth_deg=roof_azimuth_deg,
    )

    annual_kwh = (
        capacity_kw
        * PEAK_SUN_HOURS_PER_DAY
        * DAYS_PER_YEAR
        * effective_pr
        * incidence_factor
        * (1.0 - shading_loss)
    )
    annual_kwh = round(max(0.0, annual_kwh), 1)

    return SolarAnalysisResult(
        usable_roof_area_m2=usable_area,
        shading_loss_factor=round(shading_loss, 4),
        panel_count=panel_count,
        capacity_kw=capacity_kw,
        effective_pr=effective_pr,
        annual_generation_kwh=annual_kwh,
        panels=panels,
        hourly_exposure=hourly_exposure,
    )
