export type RoiTier = 'high' | 'moderate' | 'low';
export type DrawTool = 'none' | 'circle' | 'lasso';
export type BasemapMode = 'street' | 'satellite';
export type ViewLayoutMode = 'split' | 'after' | 'before';
export type RoofType = 'flat' | 'sloped';

export interface BoundsResponse {
  region: string;
  building_count: number;
  bounds: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  center: [number, number]; // [lon, lat]
}

export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface FinancialSummary {
  estimated_floors: number;
  baseline_monthly_kwh: number;
  baseline_monthly_bill_egp: number;
  baseline_annual_bill_egp: number;
  post_solar_monthly_kwh: number;
  post_solar_monthly_bill_egp: number;
  post_solar_annual_bill_egp: number;
  annual_savings_egp: number;
  capex_egp: number;
  payback_years: number | null;
  net_savings_25yr_egp: number;
  roi_25yr_pct: number;
  tariff_cliff_baseline: boolean;
  tariff_cliff_avoided: boolean;
  co2_offset_tons_yr: number;
  equivalent_trees: number;
  peak_grid_relief_kw: number;
}

export interface BuildingSummary {
  id: string;
  geometry: GeoJSONPolygon;
  centroid: [number, number];
  height_m: number;
  height_estimated: boolean;
  roof_area_m2: number;
  usable_roof_area_m2: number;
  shading_loss_factor: number;
  panel_count: number;
  capacity_kw: number;
  annual_generation_kwh: number;
  roi_tier: RoiTier;
  financials: FinancialSummary;
}

export interface HourlySunExposure {
  hour: number;
  sun_altitude_deg: number;
  sun_azimuth_deg: number;
  shaded_fraction: number;
  exposure_pct: number;
}

export interface PanelGeometry {
  coordinates: number[][];
  tilt_deg: number;
  azimuth_deg: number;
  shaded_fraction: number;
}

export interface NeighborBuilding {
  id: string;
  height_m: number;
  centroid: [number, number];
  geometry: GeoJSONPolygon;
}

export interface BuildingDetailResponse extends BuildingSummary {
  roof_type: RoofType;
  roof_tilt_deg: number;
  roof_azimuth_deg: number;
  usable_ratio: number;
  dust_factor: number;
  effective_pr: number;
  panels: PanelGeometry[];
  hourly_exposure: HourlySunExposure[];
  neighbors: NeighborBuilding[];
}

export interface DistrictKPIs {
  buildings_analyzed: number;
  viable_buildings: number;
  total_panels: number;
  total_capacity_kw: number;
  total_annual_generation_kwh: number;
  total_capex_egp: number;
  total_baseline_monthly_bill_egp: number;
  total_post_solar_monthly_bill_egp: number;
  total_baseline_annual_bill_egp: number;
  total_post_solar_annual_bill_egp: number;
  total_annual_savings_egp: number;
  avg_payback_years: number | null;
  tariff_cliff_buildings_baseline: number;
  tariff_cliff_buildings_avoided: number;
  total_co2_offset_tons_yr: number;
  total_equivalent_trees: number;
  total_peak_grid_relief_kw: number;
}

export interface AreaAnalysisResponse {
  kpis: DistrictKPIs;
  buildings: BuildingSummary[];
  query_time_ms: number;
}

export interface BuildingOverrideParams {
  monthly_bill_egp?: number | null;
  roof_type?: RoofType;
  roof_tilt_deg?: number;
  roof_azimuth_deg?: number;
  usable_ratio_override?: number | null;
  dust_factor?: number;
}
