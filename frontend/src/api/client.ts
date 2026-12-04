import type { FeatureCollection } from 'geojson';
import type {
  AreaAnalysisResponse,
  BoundsResponse,
  BuildingDetailResponse,
  BuildingOverrideParams,
  GeoJSONPolygon,
} from '../types/solar';

const API_BASE = '/api';

async function handleJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchBounds(): Promise<BoundsResponse> {
  const res = await fetch(`${API_BASE}/buildings/bounds`);
  return handleJson<BoundsResponse>(res);
}

export async function fetchFootprints(): Promise<FeatureCollection> {
  const res = await fetch(`${API_BASE}/buildings/footprints`);
  return handleJson<FeatureCollection>(res);
}

export async function analyzeArea(
  polygon: GeoJSONPolygon,
  dustFactor = 0.12,
): Promise<AreaAnalysisResponse> {
  const res = await fetch(`${API_BASE}/analyze/area`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ polygon, dust_factor: dustFactor }),
  });
  return handleJson<AreaAnalysisResponse>(res);
}

export async function analyzeBuilding(
  buildingId: string,
  overrides: BuildingOverrideParams = {},
): Promise<BuildingDetailResponse> {
  const res = await fetch(`${API_BASE}/analyze/building/${encodeURIComponent(buildingId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(overrides),
  });
  return handleJson<BuildingDetailResponse>(res);
}
