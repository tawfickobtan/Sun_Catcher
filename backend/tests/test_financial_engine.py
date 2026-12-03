"""Unit tests for the Egypt 7-tier tariff & financial engine."""

from __future__ import annotations

from app.financial_engine import (
    calculate_egypt_monthly_bill_egp,
    calculate_financials,
    classify_roi_tier,
    estimate_monthly_kwh_from_bill,
)


def test_egypt_tariff_cliff_jump_above_1000_kwh() -> None:
    bill_950 = calculate_egypt_monthly_bill_egp(950)
    bill_1000 = calculate_egypt_monthly_bill_egp(1000)
    bill_1001 = calculate_egypt_monthly_bill_egp(1001)
    bill_1200 = calculate_egypt_monthly_bill_egp(1200)

    # Tier 6 (<= 1000) is 2.10 EGP/kWh flat -> 2,100 EGP at 1,000 kWh
    assert bill_1000 == 2100.0
    # Tier 7 (> 1000) is 2.74 EGP/kWh flat across ENTIRE bill -> sharp jump at 1,001 kWh
    assert bill_1001 == round(1001 * 2.74, 2)
    assert (bill_1001 - bill_1000) > 600.0, "Crossing 1,000 kWh must trigger the Tariff Cliff"

    # Dropping from 1,200 kWh -> 850 kWh (350 kWh reduction) saves more per kWh than 950 -> 600
    savings_across_cliff = bill_1200 - calculate_egypt_monthly_bill_egp(850)
    linear_top_rate_value = 350 * 2.74
    assert savings_across_cliff > linear_top_rate_value


def test_tariff_cliff_avoided_flag_and_payback() -> None:
    # Building consuming 1,200 kWh/mo; solar generates 350 kWh/mo (4,200 kWh/yr) -> net 850 kWh/mo
    fin = calculate_financials(
        roof_area_m2=150.0,
        height_m=9.6,
        capacity_kw=3.3,  # 6 panels
        annual_generation_kwh=4200.0,
        monthly_kwh_override=1200.0,
    )

    assert fin.tariff_cliff_baseline is True
    assert fin.tariff_cliff_avoided is True
    assert fin.baseline_monthly_bill_egp == round(1200 * 2.74, 2)
    assert fin.post_solar_monthly_bill_egp == round(850 * 2.10, 2)
    assert fin.annual_savings_egp == round((fin.baseline_monthly_bill_egp - fin.post_solar_monthly_bill_egp) * 12, 2)
    assert fin.payback_years is not None and fin.payback_years > 0
    assert fin.co2_offset_tons_yr == round(4200.0 * 0.00045, 2)


def test_manual_bill_override_and_zero_capacity_safety() -> None:
    # Bill inversion round-trip above cliff
    kwh = estimate_monthly_kwh_from_bill(4110.0)
    assert abs(kwh - 1500.0) < 1.0

    # Zero solar capacity must not divide by zero
    fin_zero = calculate_financials(
        roof_area_m2=40.0,
        height_m=6.0,
        capacity_kw=0.0,
        annual_generation_kwh=0.0,
        monthly_bill_override_egp=1200.0,
    )
    assert fin_zero.payback_years is None
    assert fin_zero.annual_savings_egp == 0.0
    assert classify_roi_tier(fin_zero.payback_years) == "low"
