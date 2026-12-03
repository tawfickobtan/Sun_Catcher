import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Leaf,
  RotateCcw,
  Sun,
  Wind,
  Zap,
} from 'lucide-react';
import type {
  BuildingDetailResponse,
  BuildingOverrideParams,
  RoofType,
} from '../types/solar';
import {
  formatEgp,
  formatHour,
  formatKw,
  formatKwh,
  formatPayback,
  roiBadgeStyle,
} from '../utils/format';

interface BuildingInspectorProps {
  building: BuildingDetailResponse;
  loading: boolean;
  sunHour: number;
  onChangeSunHour: (hour: number) => void;
  overrides: BuildingOverrideParams;
  onApplyOverrides: (next: BuildingOverrideParams) => void;
  onBackToDistrict: () => void;
}

export default function BuildingInspector({
  building,
  loading,
  sunHour,
  onChangeSunHour,
  overrides,
  onApplyOverrides,
  onBackToDistrict,
}: BuildingInspectorProps) {
  const [billInput, setBillInput] = useState<string>(
    overrides.monthly_bill_egp ? String(overrides.monthly_bill_egp) : '',
  );

  // Sync bill input when stepping to a different building
  useEffect(() => {
    setBillInput(overrides.monthly_bill_egp ? String(overrides.monthly_bill_egp) : '');
  }, [building.id, overrides.monthly_bill_egp]);

  const badge = roiBadgeStyle(building.roi_tier);
  const activeHourEntry =
    building.hourly_exposure.find((h) => h.hour === Math.round(sunHour)) ??
    building.hourly_exposure[0];

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(billInput);
    if (Number.isFinite(val) && val > 0) {
      onApplyOverrides({ ...overrides, monthly_bill_egp: val });
    }
  };

  const handleBillReset = () => {
    setBillInput('');
    onApplyOverrides({ ...overrides, monthly_bill_egp: null });
  };

  const roofType: RoofType = overrides.roof_type ?? building.roof_type;
  const roofTilt = overrides.roof_tilt_deg ?? building.roof_tilt_deg;
  const roofAzimuth = overrides.roof_azimuth_deg ?? building.roof_azimuth_deg;
  const dustFactor = overrides.dust_factor ?? building.dust_factor;

  return (
    <aside className="flex h-full w-[400px] shrink-0 flex-col border-l border-[#DDD4C7] bg-[#F6F3EE] text-[#1F1B18]">
      {/* Header */}
      <div className="border-b border-[#DDD4C7] px-5 py-3.5">
        <button
          type="button"
          onClick={onBackToDistrict}
          className="mb-2 flex items-center gap-1 text-xs font-semibold text-[#1F6E52] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to District
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1F1B18] tabular-nums">
              Building {building.id}
            </h2>
            <p className="text-xs text-[#5C5248] tabular-nums">
              {building.financials.estimated_floors} Floors · {building.height_m.toFixed(1)}m ·{' '}
              {Math.round(building.roof_area_m2)} m² roof
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
          >
            {badge.label}
          </span>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className={`flex-1 space-y-4 overflow-y-auto px-5 py-4 ${loading ? 'opacity-70' : ''}`}>
        {/* Before vs After Comparison Card */}
        <div className="rounded-2xl border border-[#DDD4C7] bg-[#ECE6DC] p-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#FAF8F5] p-3">
              <span className="inline-block rounded-full bg-[#EAE4DC] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#5C5248] uppercase">
                Before
              </span>
              <p className="mt-2 text-[11px] text-[#5C5248]">Monthly Bill</p>
              <p className="text-base font-bold text-[#1F1B18] tabular-nums">
                {formatEgp(building.financials.baseline_monthly_bill_egp)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8A7F73] tabular-nums">
                {Math.round(building.financials.baseline_monthly_kwh).toLocaleString()} kWh/mo
              </p>
            </div>

            <div className="rounded-xl border border-[#1F6E52]/20 bg-[#FAF8F5] p-3">
              <span className="inline-block rounded-full bg-[#DFECE6] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#1F6E52] uppercase">
                After
              </span>
              <p className="mt-2 text-[11px] text-[#5C5248]">Post-Solar Bill</p>
              <p className="text-base font-bold text-[#1F6E52] tabular-nums">
                {formatEgp(building.financials.post_solar_monthly_bill_egp)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#C58B2A] tabular-nums">
                Payback: {formatPayback(building.financials.payback_years)}
              </p>
            </div>
          </div>

          {building.financials.tariff_cliff_avoided && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E4DFE7] px-3 py-2 text-xs text-[#675B6E]">
              <Zap className="h-4 w-4 shrink-0 text-[#C58B2A]" />
              <span>
                <strong>Tariff Cliff Avoided</strong> — Dropped below 1,000 kWh/mo flat-rate tier
              </span>
            </div>
          )}

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#DDD4C7] pt-2.5 text-center">
            <div>
              <p className="text-[10px] text-[#5C5248]">System</p>
              <p className="text-xs font-bold text-[#1F1B18] tabular-nums">
                {formatKw(building.capacity_kw)}
              </p>
              <p className="text-[10px] text-[#8A7F73] tabular-nums">
                {building.panel_count} panels
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#5C5248]">Annual Yield</p>
              <p className="text-xs font-bold text-[#1F6E52] tabular-nums">
                {formatKwh(building.annual_generation_kwh)}
              </p>
              <p className="text-[10px] text-[#8A7F73] tabular-nums">
                PR {(building.effective_pr * 100).toFixed(0)}%
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#5C5248]">Install Cost</p>
              <p className="text-xs font-bold text-[#1F1B18] tabular-nums">
                {formatEgp(building.financials.capex_egp, true)}
              </p>
              <p className="text-[10px] text-[#1F6E52] tabular-nums">
                +{formatEgp(building.financials.annual_savings_egp, true)}/yr
              </p>
            </div>
          </div>
        </div>

        {/* Time-of-Day Sun Slider (08:00 - 17:00) & Dust */}
        <div className="space-y-3 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18]">
              <Sun className="h-4 w-4 text-[#C58B2A]" />
              Sun &amp; Shading Simulation
            </div>
            <span className="rounded-full bg-[#F3E8D2] px-2.5 py-0.5 text-xs font-bold text-[#9A6A19] tabular-nums">
              {formatHour(sunHour)}
            </span>
          </div>

          <input
            type="range"
            min={8}
            max={17}
            step={1}
            value={sunHour}
            onChange={(e) => onChangeSunHour(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#ECE6DC] accent-[#C58B2A]"
          />

          <div className="flex items-center justify-between text-[11px] text-[#5C5248] tabular-nums">
            <span>08:00</span>
            <span>
              Exposure:{' '}
              <strong className="text-[#1F6E52]">
                {activeHourEntry ? `${activeHourEntry.exposure_pct.toFixed(0)}%` : '100%'}
              </strong>{' '}
              (Alt {activeHourEntry?.sun_altitude_deg.toFixed(0)}°)
            </span>
            <span>17:00</span>
          </div>

          <div className="flex items-center justify-between border-t border-[#DDD4C7] pt-2.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#5C5248]">
              <Wind className="h-3.5 w-3.5 text-[#C58B2A]" />
              Cairo Dust
            </span>
            <div className="flex rounded-lg bg-[#ECE6DC] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => onApplyOverrides({ ...overrides, dust_factor: 0.12 })}
                className={`rounded-md px-2 py-0.5 ${
                  dustFactor <= 0.14
                    ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
                    : 'text-[#5C5248]'
                }`}
              >
                Cleaned (12%)
              </button>
              <button
                type="button"
                onClick={() => onApplyOverrides({ ...overrides, dust_factor: 0.20 })}
                className={`rounded-md px-2 py-0.5 ${
                  dustFactor > 0.14
                    ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
                    : 'text-[#5C5248]'
                }`}
              >
                Dusty (20%)
              </button>
            </div>
          </div>
        </div>

        {/* Roof Type & Bill Overrides */}
        <div className="space-y-3.5 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B18]">
              <Compass className="h-4 w-4 text-[#5C5248]" />
              Roof Geometry
            </span>
            <div className="flex rounded-lg bg-[#ECE6DC] p-0.5 text-[11px] font-medium">
              {(['flat', 'sloped'] as RoofType[]).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() =>
                    onApplyOverrides({
                      ...overrides,
                      roof_type: rt,
                      roof_tilt_deg: rt === 'flat' ? 28 : roofTilt,
                      roof_azimuth_deg: rt === 'flat' ? 180 : roofAzimuth,
                    })
                  }
                  className={`rounded-md px-2.5 py-0.5 capitalize ${
                    roofType === rt
                      ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
                      : 'text-[#5C5248]'
                  }`}
                >
                  {rt}
                </button>
              ))}
            </div>
          </div>

          {roofType === 'sloped' && (
            <div className="space-y-2.5 rounded-xl bg-[#ECE6DC]/60 p-3">
              <div>
                <div className="flex justify-between text-[11px] text-[#5C5248] tabular-nums">
                  <span>Roof Tilt</span>
                  <span className="font-semibold text-[#1F1B18]">{roofTilt}°</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={45}
                  step={1}
                  value={roofTilt}
                  onChange={(e) =>
                    onApplyOverrides({
                      ...overrides,
                      roof_type: 'sloped',
                      roof_tilt_deg: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-1.5 w-full cursor-pointer accent-[#1F6E52]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-[#5C5248] tabular-nums">
                  <span>Roof Azimuth (180° = South)</span>
                  <span className="font-semibold text-[#1F1B18]">{roofAzimuth}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={roofAzimuth}
                  onChange={(e) =>
                    onApplyOverrides({
                      ...overrides,
                      roof_type: 'sloped',
                      roof_azimuth_deg: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-1.5 w-full cursor-pointer accent-[#1F6E52]"
                />
              </div>
            </div>
          )}

          {/* Manual Monthly Bill Override */}
          <form onSubmit={handleBillSubmit} className="space-y-2 border-t border-[#DDD4C7] pt-3">
            <label className="block text-xs font-semibold text-[#1F1B18]">
              Manual Monthly Bill Override (EGP)
            </label>
            <div className="flex gap-1.5">
              <input
                type="number"
                min={50}
                step={50}
                placeholder={`Auto: ${Math.round(building.financials.baseline_monthly_bill_egp)} EGP`}
                value={billInput}
                onChange={(e) => setBillInput(e.target.value)}
                className="w-full rounded-xl border border-[#C7BBAE] bg-[#F6F3EE] px-3 py-1.5 text-xs text-[#1F1B18] outline-none focus:border-[#1F6E52] tabular-nums"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#1F6E52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#195A43]"
              >
                Apply
              </button>
              {overrides.monthly_bill_egp && (
                <button
                  type="button"
                  onClick={handleBillReset}
                  title="Reset to auto estimate"
                  className="rounded-xl border border-[#C7BBAE] bg-[#FAF8F5] px-2 py-1.5 text-[#5C5248] hover:bg-[#ECE6DC]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Environmental Impact Strip */}
        <div className="flex items-center justify-between rounded-xl border border-[#DDD4C7] bg-[#DFECE6]/60 px-3.5 py-2.5 text-xs text-[#1F6E52]">
          <span className="flex items-center gap-1.5 font-semibold">
            <Leaf className="h-4 w-4" />
            {building.financials.co2_offset_tons_yr.toFixed(2)} tCO₂/yr offset
          </span>
          <span className="font-medium tabular-nums">
            ≈ {building.financials.equivalent_trees} trees · 25-yr ROI{' '}
            {building.financials.roi_25yr_pct.toFixed(0)}%
          </span>
        </div>
      </div>
    </aside>
  );
}
