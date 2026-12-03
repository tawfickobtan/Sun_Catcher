import type { RoiTier } from '../types/solar';

export function formatEgp(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return '—';
  if (compact) {
    if (Math.abs(amount) >= 1_000_000) {
      return `${(amount / 1_000_000).toFixed(2)}M EGP`;
    }
    if (Math.abs(amount) >= 10_000) {
      return `${(amount / 1_000).toFixed(1)}k EGP`;
    }
  }
  return `${Math.round(amount).toLocaleString('en-US')} EGP`;
}

export function formatKw(kw: number): string {
  if (!Number.isFinite(kw)) return '—';
  if (kw >= 1000) return `${(kw / 1000).toFixed(2)} MW`;
  return `${kw.toFixed(1)} kW`;
}

export function formatKwh(kwh: number): string {
  if (!Number.isFinite(kwh)) return '—';
  if (kwh >= 1_000_000) return `${(kwh / 1_000_000).toFixed(2)} GWh`;
  if (kwh >= 10_000) return `${(kwh / 1_000).toFixed(1)} MWh`;
  return `${Math.round(kwh).toLocaleString('en-US')} kWh`;
}

export function formatPayback(years: number | null): string {
  if (years === null || !Number.isFinite(years)) return 'N/A';
  return `${years.toFixed(1)} yrs`;
}

export function formatHour(hour: number): string {
  const h = Math.floor(hour);
  return `${String(h).padStart(2, '0')}:00`;
}

export function roiFillHex(tier: RoiTier): string {
  switch (tier) {
    case 'high':
      return '#267A5B';
    case 'moderate':
      return '#C99232';
    case 'low':
      return '#9C8B7A';
  }
}

export function roiBadgeStyle(tier: RoiTier): { bg: string; text: string; label: string } {
  switch (tier) {
    case 'high':
      return { bg: 'bg-[#DFECE6]', text: 'text-[#1F6E52]', label: 'High ROI' };
    case 'moderate':
      return { bg: 'bg-[#F3E8D2]', text: 'text-[#9A6A19]', label: 'Moderate ROI' };
    case 'low':
      return { bg: 'bg-[#EAE4DC]', text: 'text-[#6B5D50]', label: 'Lower ROI' };
  }
}

/** Generate a GeoJSON circle polygon (EPSG:4326) around [lon, lat] with radius in meters. */
export function createCirclePolygon(
  centerLon: number,
  centerLat: number,
  radiusMeters: number,
  steps = 48,
): { type: 'Polygon'; coordinates: number[][][] } {
  const coords: number[][] = [];
  const latRad = (centerLat * Math.PI) / 180;
  const metersPerDegLat = 111_320;
  const metersPerDegLon = 111_320 * Math.cos(latRad);

  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * 2 * Math.PI;
    const dx = Math.cos(angle) * radiusMeters;
    const dy = Math.sin(angle) * radiusMeters;
    coords.push([centerLon + dx / metersPerDegLon, centerLat + dy / metersPerDegLat]);
  }
  return { type: 'Polygon', coordinates: [coords] };
}

/** Approximate great-circle distance in meters between two [lon, lat] points. */
export function distanceMeters(a: [number, number], b: [number, number]): number {
  const latMid = (((a[1] + b[1]) / 2) * Math.PI) / 180;
  const dx = (b[0] - a[0]) * 111_320 * Math.cos(latMid);
  const dy = (b[1] - a[1]) * 111_320;
  return Math.hypot(dx, dy);
}
