"""Unit tests for the deterministic solar placement & shading engine."""

from __future__ import annotations

from shapely.geometry import Polygon, box

from app.solar_engine import (
    analyze_building_solar,
    compute_hourly_shading,
    compute_roof_incidence_factor,
    pack_solar_panels,
)
from app.spatial import BuildingRecord, to_utm_geom, to_wgs84_geom


def _make_record(bid: str, poly_utm: Polygon, height_m: float) -> BuildingRecord:
    poly_wgs84 = to_wgs84_geom(poly_utm)
    c = poly_wgs84.centroid
    return BuildingRecord(
        id=bid,
        height_m=height_m,
        height_estimated=False,
        roof_area_m2=round(poly_utm.area, 2),
        centroid=[round(c.x, 6), round(c.y, 6)],
        base_shading_factor=0.0,
        source="test",
        geom_wgs84=poly_wgs84,
        geom_utm=poly_utm,
        geojson_geom={"type": "Polygon", "coordinates": [list(poly_wgs84.exterior.coords)]},
    )


def test_panels_strictly_inside_roof_and_non_overlapping() -> None:
    # 20m x 16m roof in New Cairo UTM coordinates
    cx, cy = 350_000.0, 3_318_000.0
    roof = box(cx - 10, cy - 8, cx + 10, cy + 8)

    panels, count, usable_area = pack_solar_panels(
        roof_poly_utm=roof,
        weighted_shadows=[],
        usable_ratio=0.70,
        roof_type="flat",
        include_geometries=True,
    )

    assert count > 0
    assert len(panels) == count
    assert usable_area > 0

    # Reproject placed panels back to UTM and verify strict containment & non-overlap
    utm_panels: list[Polygon] = []
    for p in panels:
        poly_wgs84 = Polygon(p.coordinates)
        poly_utm = to_utm_geom(poly_wgs84)
        assert roof.buffer(0.05).contains(poly_utm), "Panel extends outside roof polygon"
        utm_panels.append(poly_utm)

    for i in range(len(utm_panels)):
        for j in range(i + 1, len(utm_panels)):
            overlap = utm_panels[i].intersection(utm_panels[j]).area
            assert overlap < 1e-3, f"Panels {i} and {j} overlap by {overlap:.4f} m^2"


def test_taller_south_neighbor_increases_shading_over_north_neighbor() -> None:
    cx, cy = 350_000.0, 3_318_000.0
    target_poly = box(cx - 8, cy - 8, cx + 8, cy + 8)
    target_height = 10.0

    # Tall tower 12m directly SOUTH (smaller Y in UTM)
    south_tower = _make_record("SOUTH", box(cx - 12, cy - 28, cx + 12, cy - 12), height_m=38.0)
    # Identical tall tower 12m directly NORTH (larger Y in UTM)
    north_tower = _make_record("NORTH", box(cx - 12, cy + 12, cx + 12, cy + 28), height_m=38.0)

    _, _, shade_none = compute_hourly_shading(target_poly, target_height, [])
    hourly_south, _, shade_south = compute_hourly_shading(target_poly, target_height, [south_tower])
    _, _, shade_north = compute_hourly_shading(target_poly, target_height, [north_tower])

    assert shade_none == 0.0
    assert shade_south > 0.15, f"Expected significant south-tower shading, got {shade_south}"
    assert shade_south > shade_north, (
        f"In Cairo (~30°N), a tall neighbor to the South ({shade_south}) must cast more shadow "
        f"than one to the North ({shade_north})"
    )
    assert len(hourly_south) == 10  # 08:00 through 17:00


def test_sloped_roof_orientation_and_dust_derating() -> None:
    cx, cy = 350_000.0, 3_318_000.0
    target = _make_record("T1", box(cx - 10, cy - 10, cx + 10, cy + 10), height_m=12.0)

    south_factor = compute_roof_incidence_factor("sloped", roof_tilt_deg=28.0, roof_azimuth_deg=180.0)
    north_factor = compute_roof_incidence_factor("sloped", roof_tilt_deg=35.0, roof_azimuth_deg=0.0)
    assert south_factor > north_factor

    clean_res = analyze_building_solar(target, neighbors=[], dust_factor=0.12)
    dusty_res = analyze_building_solar(target, neighbors=[], dust_factor=0.20)
    assert clean_res.annual_generation_kwh > dusty_res.annual_generation_kwh > 0
