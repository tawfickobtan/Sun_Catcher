"""
Centralized configuration and tunable physical/financial constants for Sun_Catcher.
All Egypt tariff brackets, Cairo irradiance, panel specs, derating factors, and CAPEX
live here so they can be audited and tuned in one place.
"""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

# Load backend/.env if present
BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
load_dotenv(BACKEND_DIR / ".env")

# Data paths
DEFAULT_GEOJSON_PATH = PROJECT_ROOT / "data" / "processed" / "new_cairo_buildings.geojson"
GEOJSON_PATH = Path(os.getenv("SUN_CATCHER_GEOJSON_PATH", str(DEFAULT_GEOJSON_PATH)))

# --- Cairo Geography & Solar Resource (PVGIS / NASA POWER baseline for New Cairo) ---
CAIRO_LAT_DEG: float = 30.0074
CAIRO_LON_DEG: float = 31.4913
PEAK_SUN_HOURS_PER_DAY: float = 5.7  # kWh/m^2/day annual average GHI in New Cairo
DAYS_PER_YEAR: int = 365

# --- Panel Specifications (550W Commercial Monocrystalline) ---
PANEL_WATTAGE_KW: float = 0.55
PANEL_LENGTH_M: float = 2.28  # east-west (landscape) or north-south span
PANEL_WIDTH_M: float = 1.13
DEFAULT_PANEL_TILT_DEG: float = 28.0  # optimal annual tilt for Cairo (~30 deg N)
DEFAULT_PANEL_AZIMUTH_DEG: float = 180.0  # due South
ROW_SPACING_M: float = 1.65  # inter-row pitch gap preventing winter-solstice self-shading
PANEL_COL_GAP_M: float = 0.08  # small structural clamp gap between adjacent panels

# --- Roof Geometry & Packing ---
ROOF_SETBACK_M: float = 1.0  # parapet wall & maintenance clearance
ROOF_SETBACK_FALLBACK_M: float = 0.5  # fallback for compact roofs
DEFAULT_USABLE_ROOF_RATIO: float = 0.70  # Cairo obstacle factor (AC units, tanks, shafts)
MAX_PANEL_SHADE_THRESHOLD: float = 0.65  # exclude panel slots shaded > 65% of daylight
NEIGHBOR_SEARCH_RADIUS_M: float = 60.0
REPRESENTATIVE_HOURS: tuple[int, ...] = (8, 9, 10, 11, 12, 13, 14, 15, 16, 17)

# --- Cairo Climate Derating (Performance Ratio components) ---
INVERTER_WIRING_EFFICIENCY: float = 0.86
DEFAULT_DUST_LOSS_FACTOR: float = 0.12  # periodic cleaning schedule
UNCLEANED_DUST_LOSS_FACTOR: float = 0.20  # uncleaned dusty Cairo roof
HIGH_TEMP_LOSS_FACTOR: float = 0.06  # Cairo summer thermal derating

# --- Building Baseline Consumption Model ---
FLOOR_HEIGHT_M: float = 3.2
BASELINE_KWH_PER_M2_MONTH: float = 2.0  # calibrated for New Cairo residential/mixed stock
MIN_BASELINE_MONTHLY_KWH: float = 180.0
MAX_BASELINE_MONTHLY_KWH: float = 15_000.0

# --- Egypt 2026 7-Tier Residential Electricity Tariff (EGP / kWh) ---
# Reflects EgyptERA residential tiering including the > 1,000 kWh/month flat-rate cliff.
EGYPT_TARIFF_CLIFF_KWH: float = 1000.0
EGYPT_TARIFF_TOP_FLAT_RATE_EGP: float = 2.74  # Tier 7: > 1,000 kWh/mo flat across entire bill
EGYPT_TARIFF_TIER6_FLAT_RATE_EGP: float = 2.10  # Tier 6: 651-1,000 kWh/mo flat across entire bill
EGYPT_TARIFF_SUBSIDIZED_BRACKETS: tuple[tuple[float, float], ...] = (
    # Progressive brackets for <= 650 kWh/mo: (upper_limit_kwh, rate_egp)
    (50.0, 0.68),    # Tier 1: 0 - 50 kWh
    (100.0, 0.78),   # Tier 2: 51 - 100 kWh
    (200.0, 0.95),   # Tier 3: 101 - 200 kWh
    (350.0, 1.55),   # Tier 4: 201 - 350 kWh
    (650.0, 1.95),   # Tier 5: 351 - 650 kWh
)

# --- Financial & Environmental Constants ---
CAPEX_PER_KW_EGP: float = 26_000.0  # turnkey on-grid net-metering rooftop solar in Egypt (EGP/kW)
SYSTEM_LIFETIME_YEARS: int = 25
NET_METERING_EXPORT_CREDIT_RATIO: float = 0.75  # credit ratio for surplus exported kWh
CO2_TONS_PER_KWH: float = 0.00045  # Egypt grid emission factor (tCO2 / kWh)
TREES_PER_TON_CO2: float = 45.0
PEAK_GRID_RELIEF_RATIO: float = 0.75  # peak kW relief per installed solar kW

# --- ROI Classification Thresholds (Payback Years) ---
ROI_HIGH_MAX_YEARS: float = 4.5
ROI_MODERATE_MAX_YEARS: float = 7.0

# --- OpenRouter AI Configuration ---
OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"
OPENROUTER_TEXT_MODEL: str = os.getenv("OPENROUTER_TEXT_MODEL", "deepseek/deepseek-chat")
OPENROUTER_VISION_MODEL: str = os.getenv("OPENROUTER_VISION_MODEL", "openai/gpt-4o-mini")
OPENROUTER_SITE_URL: str = os.getenv("OPENROUTER_SITE_URL", "http://localhost:5173")
OPENROUTER_APP_NAME: str = os.getenv("OPENROUTER_APP_NAME", "Sun_Catcher")
