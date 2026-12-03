import {
  ArrowRight,
  Building2,
  Leaf,
  Sun,
  Trees,
  Wind,
  Zap,
} from 'lucide-react';
import type { AreaAnalysisResponse, BuildingSummary } from '../types/solar';
import {
  formatEgp,
  formatKw,
  formatPayback,
  roiBadgeStyle,
} from '../utils/format';

interface DistrictPanelProps {
  regionName: string;
  totalLoadedBuildings: number;
  analysis: AreaAnalysisResponse | null;
  loading: boolean;
  dustFactor: number;
  onChangeDustFactor: (dust: number) => void;
  onSelectBuilding: (buildingId: string) => void;
  onEnter3DMode: () => void;
  onQuickSelectDemo: () => void;
}

export default function DistrictPanel({
  regionName,
  totalLoadedBuildings,
  analysis,
  loading,
  dustFactor,
  onChangeDustFactor,
  onSelectBuilding,
  onEnter3DMode,
  onQuickSelectDemo,
}: DistrictPanelProps) {
  const kpis = analysis?.kpis;
  const buildings: BuildingSummary[] = analysis?.buildings ?? [];

  return (
    <aside className="flex h-full w-[400px] shrink-0 flex-col border-l border-[#DDD4C7] bg-[#F6F3EE] text-[#1F1B18]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-[#DDD4C7] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFECE6] text-[#1F6E52]">
            <Sun className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-[#1F1B18]">
              Sun_Catcher
            </h1>
            <p className="text-xs text-[#5C5248]">{regionName}</p>
          </div>
        </div>
        <span className="rounded-full border border-[#DDD4C7] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-medium text-[#5C5248] tabular-nums">
          {totalLoadedBuildings} bldgs
        </span>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* Empty State before selection */}
        {!analysis && !loading && (
          <div className="space-y-4 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5] p-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-wider text-[#1F6E52] uppercase">
                Get Started
              </p>
              <h2 className="text-sm font-semibold text-[#1F1B18]">
                Select any New Cairo neighborhood
              </h2>
              <p className="text-xs leading-relaxed text-[#5C5248]">
                Choose <strong>Circle</strong> or <strong>Lasso</strong> in the top-left toolbar to
                draw an area on the map, then toggle <strong>Before / After</strong> to compare
                rooftop solar placement, neighbor shading, and Egypt&apos;s 7-tier tariff.
              </p>
            </div>
            <button
              type="button"
              onClick={onQuickSelectDemo}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E52] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#195A43]"
            >
              Analyze GUC &amp; 5th Settlement Sample
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-3">
            <div className="h-28 animate-pulse rounded-2xl bg-[#ECE6DC]" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-20 animate-pulse rounded-xl bg-[#ECE6DC]" />
              <div className="h-20 animate-pulse rounded-xl bg-[#ECE6DC]" />
              <div className="h-20 animate-pulse rounded-xl bg-[#ECE6DC]" />
              <div className="h-20 animate-pulse rounded-xl bg-[#ECE6DC]" />
            </div>
          </div>
        )}

        {/* Active District Analysis */}
        {analysis && kpis && !loading && (
          <>
            {/* Context Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#8A7F73] uppercase">
                  District Selection
                </p>
                <h2 className="text-sm font-semibold text-[#1F1B18] tabular-nums">
                  {kpis.buildings_analyzed} Buildings Analyzed
                </h2>
              </div>
              <span className="text-[11px] text-[#8A7F73] tabular-nums">
                {analysis.query_time_ms.toFixed(0)} ms
              </span>
            </div>

            {/* Side-by-Side BEFORE vs AFTER Comparison Card */}
            <div className="rounded-2xl border border-[#DDD4C7] bg-[#ECE6DC] p-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#FAF8F5] p-3">
                  <span className="inline-block rounded-full bg-[#EAE4DC] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#5C5248] uppercase">
                    Before
                  </span>
                  <p className="mt-2 text-[11px] text-[#5C5248]">Monthly Grid Bill</p>
                  <p className="text-base font-bold text-[#1F1B18] tabular-nums">
                    {formatEgp(kpis.total_baseline_monthly_bill_egp, true)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8A7F73] tabular-nums">
                    {formatEgp(kpis.total_baseline_annual_bill_egp, true)}/yr
                  </p>
                </div>

                <div className="rounded-xl border border-[#1F6E52]/20 bg-[#FAF8F5] p-3">
                  <span className="inline-block rounded-full bg-[#DFECE6] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#1F6E52] uppercase">
                    After
                  </span>
                  <p className="mt-2 text-[11px] text-[#5C5248]">Post-Solar Bill</p>
                  <p className="text-base font-bold text-[#1F6E52] tabular-nums">
                    {formatEgp(kpis.total_post_solar_monthly_bill_egp, true)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#1F6E52] tabular-nums">
                    Saves {formatEgp(kpis.total_annual_savings_egp, true)}/yr
                  </p>
                </div>
              </div>

              {/* Tariff Cliff Callout Pill */}
              {kpis.tariff_cliff_buildings_avoided > 0 && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E4DFE7] px-3 py-2 text-xs text-[#675B6E]">
                  <Zap className="h-4 w-4 shrink-0 text-[#C58B2A]" />
                  <span>
                    <strong className="tabular-nums">
                      {kpis.tariff_cliff_buildings_avoided}
                    </strong>{' '}
                    {kpis.tariff_cliff_buildings_avoided === 1 ? 'building avoids' : 'buildings avoid'}{' '}
                    Egypt&apos;s <strong>1,000 kWh/mo Tariff Cliff</strong>
                  </span>
                </div>
              )}
            </div>

            {/* 2x2 Aggregated KPI Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-medium text-[#5C5248]">Total Capacity</p>
                <p className="mt-1 text-xl font-bold text-[#1F1B18] tabular-nums">
                  {formatKw(kpis.total_capacity_kw)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#8A7F73] tabular-nums">
                  {kpis.total_panels.toLocaleString()} panels (550W)
                </p>
              </div>

              <div className="rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-medium text-[#5C5248]">Avg Payback</p>
                <p className="mt-1 text-xl font-bold text-[#C58B2A] tabular-nums">
                  {formatPayback(kpis.avg_payback_years)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#8A7F73] tabular-nums">
                  CAPEX {formatEgp(kpis.total_capex_egp, true)}
                </p>
              </div>

              <div className="rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] p-3">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[#5C5248]">
                  <Leaf className="h-3.5 w-3.5 text-[#1F6E52]" />
                  CO₂ Offset
                </div>
                <p className="mt-1 text-lg font-bold text-[#1F6E52] tabular-nums">
                  {kpis.total_co2_offset_tons_yr.toFixed(1)} t/yr
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#8A7F73] tabular-nums">
                  <Trees className="h-3 w-3 text-[#1F6E52]" />
                  {kpis.total_equivalent_trees.toLocaleString()} trees
                </p>
              </div>

              <div className="rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-medium text-[#5C5248]">Peak Grid Relief</p>
                <p className="mt-1 text-lg font-bold text-[#1F1B18] tabular-nums">
                  {formatKw(kpis.total_peak_grid_relief_kw)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#8A7F73]">Midday Cairo load cut</p>
              </div>
            </div>

            {/* Cairo Dust / Soiling Toggle */}
            <div className="flex items-center justify-between rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5C5248]">
                <Wind className="h-3.5 w-3.5 text-[#C58B2A]" />
                Cairo Dust Factor
              </div>
              <div className="flex rounded-lg bg-[#ECE6DC] p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => onChangeDustFactor(0.12)}
                  className={`rounded-md px-2 py-0.5 transition-colors ${
                    dustFactor <= 0.14
                      ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
                      : 'text-[#5C5248]'
                  }`}
                >
                  Cleaned (12%)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDustFactor(0.20)}
                  className={`rounded-md px-2 py-0.5 transition-colors ${
                    dustFactor > 0.14
                      ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
                      : 'text-[#5C5248]'
                  }`}
                >
                  Dusty (20%)
                </button>
              </div>
            </div>

            {/* Primary CTA: Inspect Buildings in 3D */}
            {buildings.length > 0 && (
              <button
                type="button"
                onClick={onEnter3DMode}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E52] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#195A43]"
              >
                Inspect Buildings in 3D
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {/* Ranked Top Buildings List */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wider text-[#5C5248] uppercase">
                  Ranked by Payback (ROI)
                </h3>
                <span className="text-[11px] text-[#8A7F73]">Click any to inspect 3D</span>
              </div>

              {buildings.length === 0 ? (
                <p className="rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] p-3 text-xs text-[#5C5248]">
                  No buildings found inside this selection. Try drawing over the New Cairo
                  footprints.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {buildings.slice(0, 30).map((b) => {
                    const badge = roiBadgeStyle(b.roi_tier);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onSelectBuilding(b.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-[#DDD4C7] bg-[#FAF8F5] px-3 py-2.5 text-left transition-colors hover:border-[#1F6E52] hover:bg-[#FAF8F5]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#8A7F73]" />
                            <span className="text-xs font-semibold text-[#1F1B18] tabular-nums">
                              {b.id}
                            </span>
                            {b.financials.tariff_cliff_avoided && (
                              <span className="rounded bg-[#E4DFE7] px-1.5 py-0.5 text-[10px] font-semibold text-[#675B6E]">
                                Cliff Cut
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#5C5248] tabular-nums">
                            {Math.round(b.roof_area_m2)} m² · {b.panel_count} panels ·{' '}
                            {formatEgp(b.financials.annual_savings_egp, true)}/yr
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${badge.bg} ${badge.text}`}
                        >
                          {formatPayback(b.financials.payback_years)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
