"""FastAPI application entrypoint for Sun_Catcher."""

from __future__ import annotations

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import DEFAULT_USABLE_ROOF_RATIO, GEOJSON_PATH
from app.financial_engine import calculate_financials, classify_roi_tier
from app.models import (
    AreaAnalysisRequest,
    AreaAnalysisResponse,
    BoundsResponse,
    BuildingDetailResponse,
    BuildingOverrideRequest,
    BuildingSummary,
    DistrictKPIs,
    HealthResponse,
    NeighborBuilding,
)
from app.solar_engine import analyze_building_solar
from app.spatial import spatial_store


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if GEOJSON_PATH.exists():
        spatial_store.load(GEOJSON_PATH)
    yield


app = FastAPI(
    title="Sun_Catcher API",
    description="Geospatial rooftop solar assessment platform for Greater Cairo (GIW 2026).",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="Sun_Catcher",
        buildings_loaded=len(spatial_store.buildings),
        bounds=spatial_store.bounds if spatial_store.buildings else None,
    )


@app.get("/api/buildings/bounds", response_model=BoundsResponse)
def get_buildings_bounds() -> BoundsResponse:
    return BoundsResponse(
        region=spatial_store.region,
        building_count=len(spatial_store.buildings),
        bounds=spatial_store.bounds,
        center=spatial_store.center,
    )


@app.get("/api/buildings/footprints")
def get_buildings_footprints() -> dict:
    """Return lightweight GeoJSON FeatureCollection of all loaded footprints for base map context."""
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {
                    "id": b.id,
                    "height_m": b.height_m,
                    "roof_area_m2": b.roof_area_m2,
                },
                "geometry": b.geojson_geom,
            }
            for b in spatial_store.buildings
        ],
    }


@app.post("/api/analyze/area", response_model=AreaAnalysisResponse)
def analyze_area(req: AreaAnalysisRequest) -> AreaAnalysisResponse:
    t0 = time.perf_counter()
    matched = spatial_store.query_polygon(req.polygon.model_dump())

    summaries: list[BuildingSummary] = []
    for rec in matched:
        solar = analyze_building_solar(
            building=rec,
            neighbors=[],
            dust_factor=req.dust_factor,
            include_panel_geometries=False,
            use_precomputed_shading_fast=True,
        )
        fin = calculate_financials(
            roof_area_m2=rec.roof_area_m2,
            height_m=rec.height_m,
            capacity_kw=solar.capacity_kw,
            annual_generation_kwh=solar.annual_generation_kwh,
        )
        summaries.append(
            BuildingSummary(
                id=rec.id,
                geometry=rec.geojson_geom,
                centroid=rec.centroid,
                height_m=rec.height_m,
                height_estimated=rec.height_estimated,
                roof_area_m2=rec.roof_area_m2,
                usable_roof_area_m2=solar.usable_roof_area_m2,
                shading_loss_factor=solar.shading_loss_factor,
                panel_count=solar.panel_count,
                capacity_kw=solar.capacity_kw,
                annual_generation_kwh=solar.annual_generation_kwh,
                roi_tier=classify_roi_tier(fin.payback_years),
                financials=fin,
            )
        )

    # Rank by shortest payback (highest ROI), then by highest annual savings
    summaries.sort(
        key=lambda b: (
            b.financials.payback_years if b.financials.payback_years is not None else 9999.0,
            -b.financials.annual_savings_egp,
        )
    )

    viable = [b for b in summaries if b.panel_count > 0 and b.financials.payback_years is not None]
    total_capex = round(sum(b.financials.capex_egp for b in summaries), 2)
    total_annual_savings = round(sum(b.financials.annual_savings_egp for b in summaries), 2)
    avg_payback = (
        round(total_capex / total_annual_savings, 2)
        if (total_capex > 0 and total_annual_savings > 0)
        else None
    )

    kpis = DistrictKPIs(
        buildings_analyzed=len(summaries),
        viable_buildings=len(viable),
        total_panels=sum(b.panel_count for b in summaries),
        total_capacity_kw=round(sum(b.capacity_kw for b in summaries), 2),
        total_annual_generation_kwh=round(sum(b.annual_generation_kwh for b in summaries), 1),
        total_capex_egp=total_capex,
        total_baseline_monthly_bill_egp=round(
            sum(b.financials.baseline_monthly_bill_egp for b in summaries), 2
        ),
        total_post_solar_monthly_bill_egp=round(
            sum(b.financials.post_solar_monthly_bill_egp for b in summaries), 2
        ),
        total_baseline_annual_bill_egp=round(
            sum(b.financials.baseline_annual_bill_egp for b in summaries), 2
        ),
        total_post_solar_annual_bill_egp=round(
            sum(b.financials.post_solar_annual_bill_egp for b in summaries), 2
        ),
        total_annual_savings_egp=total_annual_savings,
        avg_payback_years=avg_payback,
        tariff_cliff_buildings_baseline=sum(
            1 for b in summaries if b.financials.tariff_cliff_baseline
        ),
        tariff_cliff_buildings_avoided=sum(
            1 for b in summaries if b.financials.tariff_cliff_avoided
        ),
        total_co2_offset_tons_yr=round(
            sum(b.financials.co2_offset_tons_yr for b in summaries), 2
        ),
        total_equivalent_trees=sum(b.financials.equivalent_trees for b in summaries),
        total_peak_grid_relief_kw=round(
            sum(b.financials.peak_grid_relief_kw for b in summaries), 2
        ),
    )

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return AreaAnalysisResponse(kpis=kpis, buildings=summaries, query_time_ms=elapsed_ms)


@app.post("/api/analyze/building/{building_id}", response_model=BuildingDetailResponse)
def analyze_building(
    building_id: str,
    req: BuildingOverrideRequest | None = None,
) -> BuildingDetailResponse:
    rec = spatial_store.get_building(building_id)
    if rec is None:
        raise HTTPException(status_code=404, detail=f"Building '{building_id}' not found.")

    opts = req or BuildingOverrideRequest()
    usable_ratio = (
        opts.usable_ratio_override
        if opts.usable_ratio_override is not None
        else DEFAULT_USABLE_ROOF_RATIO
    )
    neighbors = spatial_store.get_neighbors(building_id)

    solar = analyze_building_solar(
        building=rec,
        neighbors=neighbors,
        dust_factor=opts.dust_factor,
        usable_ratio=usable_ratio,
        roof_type=opts.roof_type,
        roof_tilt_deg=opts.roof_tilt_deg,
        roof_azimuth_deg=opts.roof_azimuth_deg,
        include_panel_geometries=True,
        use_precomputed_shading_fast=False,
    )

    fin = calculate_financials(
        roof_area_m2=rec.roof_area_m2,
        height_m=rec.height_m,
        capacity_kw=solar.capacity_kw,
        annual_generation_kwh=solar.annual_generation_kwh,
        monthly_bill_override_egp=opts.monthly_bill_egp,
        monthly_kwh_override=opts.monthly_kwh,
    )

    neighbor_models = [
        NeighborBuilding(
            id=n.id,
            height_m=n.height_m,
            centroid=n.centroid,
            geometry=n.geojson_geom,
        )
        for n in neighbors
    ]

    return BuildingDetailResponse(
        id=rec.id,
        geometry=rec.geojson_geom,
        centroid=rec.centroid,
        height_m=rec.height_m,
        height_estimated=rec.height_estimated,
        roof_area_m2=rec.roof_area_m2,
        usable_roof_area_m2=solar.usable_roof_area_m2,
        shading_loss_factor=solar.shading_loss_factor,
        panel_count=solar.panel_count,
        capacity_kw=solar.capacity_kw,
        annual_generation_kwh=solar.annual_generation_kwh,
        roi_tier=classify_roi_tier(fin.payback_years),
        financials=fin,
        roof_type=opts.roof_type,
        roof_tilt_deg=opts.roof_tilt_deg,
        roof_azimuth_deg=opts.roof_azimuth_deg,
        usable_ratio=usable_ratio,
        dust_factor=opts.dust_factor,
        effective_pr=solar.effective_pr,
        panels=solar.panels,
        hourly_exposure=solar.hourly_exposure,
        neighbors=neighbor_models,
    )
