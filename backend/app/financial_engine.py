"""
Egypt-localized Financial & Environmental Engine.
Models Egypt's 2026 7-tier residential electricity tariff (including the
> 1,000 kWh/month flat-rate "Tariff Cliff"), CAPEX, payback period, 25-year ROI,
and CO2 / tree / peak grid relief impact.
"""

from __future__ import annotations

from typing import Literal

from app.config import (
    BASELINE_KWH_PER_M2_MONTH,
    CAPEX_PER_KW_EGP,
    CO2_TONS_PER_KWH,
    EGYPT_TARIFF_CLIFF_KWH,
    EGYPT_TARIFF_SUBSIDIZED_BRACKETS,
    EGYPT_TARIFF_TIER6_FLAT_RATE_EGP,
    EGYPT_TARIFF_TOP_FLAT_RATE_EGP,
    FLOOR_HEIGHT_M,
    MAX_BASELINE_MONTHLY_KWH,
    MIN_BASELINE_MONTHLY_KWH,
    NET_METERING_EXPORT_CREDIT_RATIO,
    PEAK_GRID_RELIEF_RATIO,
    ROI_HIGH_MAX_YEARS,
    ROI_MODERATE_MAX_YEARS,
    SYSTEM_LIFETIME_YEARS,
    TREES_PER_TON_CO2,
)
from app.models import FinancialSummary


def calculate_egypt_monthly_bill_egp(monthly_kwh: float) -> float:
    """
    Calculate monthly residential electricity bill (EGP) under Egypt's 7-tier tariff:
      - > 1,000 kWh/mo (Tier 7): Flat 2.74 EGP/kWh across the ENTIRE bill (Tariff Cliff).
      - 651 - 1,000 kWh/mo (Tier 6): Flat 2.10 EGP/kWh across the entire bill.
      - <= 650 kWh/mo (Tiers 1-5): Progressive brackets (0.68 -> 1.95 EGP/kWh).
    """
    kwh = max(0.0, float(monthly_kwh))
    if kwh == 0.0:
        return 0.0

    if kwh > EGYPT_TARIFF_CLIFF_KWH:
        return round(kwh * EGYPT_TARIFF_TOP_FLAT_RATE_EGP, 2)

    if kwh > 650.0:
        return round(kwh * EGYPT_TARIFF_TIER6_FLAT_RATE_EGP, 2)

    bill = 0.0
    prev_limit = 0.0
    for upper_limit, rate in EGYPT_TARIFF_SUBSIDIZED_BRACKETS:
        if kwh <= prev_limit:
            break
        slab = min(kwh, upper_limit) - prev_limit
        bill += slab * rate
        prev_limit = upper_limit

    return round(bill, 2)


def estimate_monthly_kwh_from_bill(monthly_bill_egp: float) -> float:
    """Invert Egypt's 7-tier tariff via binary search to convert a user's EGP bill into monthly kWh."""
    target = max(0.0, float(monthly_bill_egp))
    if target <= 0.0:
        return 0.0

    # Above the Tier 7 cliff minimum (~2,740 EGP/mo), inversion is exact linear
    if target > EGYPT_TARIFF_CLIFF_KWH * EGYPT_TARIFF_TOP_FLAT_RATE_EGP:
        return round(target / EGYPT_TARIFF_TOP_FLAT_RATE_EGP, 1)

    lo, hi = 0.0, EGYPT_TARIFF_CLIFF_KWH
    for _ in range(40):
        mid = (lo + hi) / 2.0
        if calculate_egypt_monthly_bill_egp(mid) < target:
            lo = mid
        else:
            hi = mid
    return round((lo + hi) / 2.0, 1)


def estimate_baseline_monthly_kwh(roof_area_m2: float, height_m: float) -> tuple[int, float]:
    """Estimate number of floors and baseline monthly kWh for a New Cairo building."""
    floors = max(1, int(round(height_m / FLOOR_HEIGHT_M)))
    raw_kwh = roof_area_m2 * floors * BASELINE_KWH_PER_M2_MONTH
    clamped = max(MIN_BASELINE_MONTHLY_KWH, min(MAX_BASELINE_MONTHLY_KWH, raw_kwh))
    return floors, round(clamped, 1)


def classify_roi_tier(payback_years: float | None) -> Literal["high", "moderate", "low"]:
    if payback_years is None:
        return "low"
    if payback_years < ROI_HIGH_MAX_YEARS:
        return "high"
    if payback_years <= ROI_MODERATE_MAX_YEARS:
        return "moderate"
    return "low"


def calculate_financials(
    roof_area_m2: float,
    height_m: float,
    capacity_kw: float,
    annual_generation_kwh: float,
    monthly_bill_override_egp: float | None = None,
    monthly_kwh_override: float | None = None,
) -> FinancialSummary:
    """Compute complete before/after financials, tariff cliff status, payback, and CO2 metrics."""
    floors, auto_monthly_kwh = estimate_baseline_monthly_kwh(roof_area_m2, height_m)

    if monthly_kwh_override is not None and monthly_kwh_override > 0:
        baseline_monthly_kwh = round(float(monthly_kwh_override), 1)
    elif monthly_bill_override_egp is not None and monthly_bill_override_egp > 0:
        baseline_monthly_kwh = estimate_monthly_kwh_from_bill(monthly_bill_override_egp)
    else:
        baseline_monthly_kwh = auto_monthly_kwh

    baseline_monthly_bill = (
        round(float(monthly_bill_override_egp), 2)
        if (monthly_bill_override_egp is not None and monthly_bill_override_egp > 0)
        else calculate_egypt_monthly_bill_egp(baseline_monthly_kwh)
    )
    baseline_annual_bill = round(baseline_monthly_bill * 12.0, 2)

    monthly_solar_kwh = annual_generation_kwh / 12.0
    net_monthly_kwh = max(0.0, baseline_monthly_kwh - monthly_solar_kwh)
    surplus_monthly_kwh = max(0.0, monthly_solar_kwh - baseline_monthly_kwh)

    if monthly_solar_kwh <= 0.0:
        post_solar_monthly_bill = baseline_monthly_bill
    elif monthly_bill_override_egp is not None and monthly_bill_override_egp > 0:
        # Preserve exact tariff savings delta relative to the user's entered bill
        modeled_base_bill = calculate_egypt_monthly_bill_egp(baseline_monthly_kwh)
        modeled_post_bill = calculate_egypt_monthly_bill_egp(net_monthly_kwh)
        delta = max(0.0, modeled_base_bill - modeled_post_bill)
        post_solar_monthly_bill = round(max(0.0, baseline_monthly_bill - delta), 2)
    else:
        post_solar_monthly_bill = calculate_egypt_monthly_bill_egp(net_monthly_kwh)
    # Optional net-metering export credit for surplus generation (never drives bill below 0)
    export_credit_egp = surplus_monthly_kwh * EGYPT_TARIFF_TIER6_FLAT_RATE_EGP * NET_METERING_EXPORT_CREDIT_RATIO
    post_solar_annual_bill = round(max(0.0, post_solar_monthly_bill * 12.0), 2)

    annual_bill_savings = max(0.0, baseline_annual_bill - post_solar_annual_bill)
    annual_savings = round(annual_bill_savings + (export_credit_egp * 12.0), 2)

    capex_egp = round(capacity_kw * CAPEX_PER_KW_EGP, 2)
    payback_years: float | None = (
        round(capex_egp / annual_savings, 2)
        if (capex_egp > 0 and annual_savings > 0)
        else None
    )

    net_savings_25yr = round((annual_savings * SYSTEM_LIFETIME_YEARS) - capex_egp, 2)
    roi_25yr_pct = round((net_savings_25yr / capex_egp) * 100.0, 1) if capex_egp > 0 else 0.0

    # Key Cairo insight: dropping from > 1,000 kWh/mo down to <= 1,000 kWh/mo avoids the top flat tariff
    tariff_cliff_baseline = baseline_monthly_kwh > EGYPT_TARIFF_CLIFF_KWH
    tariff_cliff_avoided = tariff_cliff_baseline and (net_monthly_kwh <= EGYPT_TARIFF_CLIFF_KWH)

    co2_offset_tons = round(annual_generation_kwh * CO2_TONS_PER_KWH, 2)
    equivalent_trees = int(round(co2_offset_tons * TREES_PER_TON_CO2))
    peak_grid_relief_kw = round(capacity_kw * PEAK_GRID_RELIEF_RATIO, 2)

    return FinancialSummary(
        estimated_floors=floors,
        baseline_monthly_kwh=baseline_monthly_kwh,
        baseline_monthly_bill_egp=baseline_monthly_bill,
        baseline_annual_bill_egp=baseline_annual_bill,
        post_solar_monthly_kwh=round(net_monthly_kwh, 1),
        post_solar_monthly_bill_egp=post_solar_monthly_bill,
        post_solar_annual_bill_egp=post_solar_annual_bill,
        annual_savings_egp=annual_savings,
        capex_egp=capex_egp,
        payback_years=payback_years,
        net_savings_25yr_egp=net_savings_25yr,
        roi_25yr_pct=roi_25yr_pct,
        tariff_cliff_baseline=tariff_cliff_baseline,
        tariff_cliff_avoided=tariff_cliff_avoided,
        co2_offset_tons_yr=co2_offset_tons,
        equivalent_trees=equivalent_trees,
        peak_grid_relief_kw=peak_grid_relief_kw,
    )
