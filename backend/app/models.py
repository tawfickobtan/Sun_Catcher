"""Pydantic v2 request and response schemas for the Sun_Catcher API."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    buildings_loaded: int
    bounds: list[float] | None = None


class BoundsResponse(BaseModel):
    region: str
    building_count: int
    bounds: list[float]  # [min_lon, min_lat, max_lon, max_lat]
    center: list[float]  # [lon, lat]


class GeoJSONPolygon(BaseModel):
    type: Literal["Polygon", "MultiPolygon"] = "Polygon"
    coordinates: list[Any]


class AreaAnalysisRequest(BaseModel):
    polygon: GeoJSONPolygon
    dust_factor: float = Field(default=0.12, ge=0.0, le=0.40)


class BuildingOverrideRequest(BaseModel):
    monthly_bill_egp: float | None = Field(default=None, gt=0)
    monthly_kwh: float | None = Field(default=None, gt=0)
    roof_type: Literal["flat", "sloped"] = "flat"
    roof_tilt_deg: float = Field(default=28.0, ge=0.0, le=60.0)
    roof_azimuth_deg: float = Field(default=180.0, ge=0.0, le=360.0)
    usable_ratio_override: float | None = Field(default=None, ge=0.1, le=1.0)
    dust_factor: float = Field(default=0.12, ge=0.0, le=0.40)


class HourlySunExposure(BaseModel):
    hour: int
    sun_altitude_deg: float
    sun_azimuth_deg: float
    shaded_fraction: float
    exposure_pct: float


class PanelGeometry(BaseModel):
    coordinates: list[list[float]]  # [[lon, lat], ...] closed or 4-corner ring
    tilt_deg: float
    azimuth_deg: float
    shaded_fraction: float


class NeighborBuilding(BaseModel):
    id: str
    height_m: float
    centroid: list[float]
    geometry: dict[str, Any]


class FinancialSummary(BaseModel):
    estimated_floors: int
    baseline_monthly_kwh: float
    baseline_monthly_bill_egp: float
    baseline_annual_bill_egp: float
    post_solar_monthly_kwh: float
    post_solar_monthly_bill_egp: float
    post_solar_annual_bill_egp: float
    annual_savings_egp: float
    capex_egp: float
    payback_years: float | None
    net_savings_25yr_egp: float
    roi_25yr_pct: float
    tariff_cliff_baseline: bool
    tariff_cliff_avoided: bool
    co2_offset_tons_yr: float
    equivalent_trees: int
    peak_grid_relief_kw: float


class BuildingSummary(BaseModel):
    id: str
    geometry: dict[str, Any]
    centroid: list[float]
    height_m: float
    height_estimated: bool
    roof_area_m2: float
    usable_roof_area_m2: float
    shading_loss_factor: float
    panel_count: int
    capacity_kw: float
    annual_generation_kwh: float
    roi_tier: Literal["high", "moderate", "low"]
    financials: FinancialSummary


class BuildingDetailResponse(BuildingSummary):
    roof_type: Literal["flat", "sloped"]
    roof_tilt_deg: float
    roof_azimuth_deg: float
    usable_ratio: float
    dust_factor: float
    effective_pr: float
    panels: list[PanelGeometry]
    hourly_exposure: list[HourlySunExposure]
    neighbors: list[NeighborBuilding]


class DistrictKPIs(BaseModel):
    buildings_analyzed: int
    viable_buildings: int
    total_panels: int
    total_capacity_kw: float
    total_annual_generation_kwh: float
    total_capex_egp: float
    total_baseline_monthly_bill_egp: float
    total_post_solar_monthly_bill_egp: float
    total_baseline_annual_bill_egp: float
    total_post_solar_annual_bill_egp: float
    total_annual_savings_egp: float
    avg_payback_years: float | None
    tariff_cliff_buildings_baseline: int
    tariff_cliff_buildings_avoided: int
    total_co2_offset_tons_yr: float
    total_equivalent_trees: int
    total_peak_grid_relief_kw: float


class AreaAnalysisResponse(BaseModel):
    kpis: DistrictKPIs
    buildings: list[BuildingSummary]
    query_time_ms: float
