import { BangladeshRegion } from '../types/agri';

export interface SoilTelemetry {
  ph: number;
  organicCarbonGKg: number; // g/kg
  clayPct: number;
  sandPct: number;
  siltPct: number;
  textureClass: string;
  fertilityHint: 'Low' | 'Medium' | 'Optimum' | 'High';
  source: string;
  updatedAt: string;
  isFallback: boolean;
}

function classifyTexture(clay: number, sand: number): string {
  if (clay >= 40) return 'Clay';
  if (sand >= 70) return 'Sandy Loam';
  if (clay >= 27) return 'Clay Loam';
  if (sand >= 45) return 'Loam';
  return 'Silt Loam';
}

function inferFertility(socGKg: number, ph: number): SoilTelemetry['fertilityHint'] {
  if (socGKg >= 16 && ph >= 5.5 && ph <= 7.4) return 'Optimum';
  if (socGKg >= 10) return 'Medium';
  return 'Low';
}

export function getRegionalFallbackSoil(region?: BangladeshRegion | null): SoilTelemetry {
  // Parse midpoint pH from region profile if available (e.g. "6.2 – 7.1")
  let ph = 6.3;
  if (region?.soilPh) {
    const nums = region.soilPh.match(/[\d.]+/g);
    if (nums && nums.length >= 2) {
      ph = Number(((Number(nums[0]) + Number(nums[1])) / 2).toFixed(1));
    }
  }
  const clayPct = region?.soilType.toLowerCase().includes('clay') ? 34 : 22;
  const sandPct = region?.soilType.toLowerCase().includes('sandy') ? 52 : 24;
  const siltPct = Math.max(0, 100 - clayPct - sandPct);

  return {
    ph,
    organicCarbonGKg: 11.5,
    clayPct,
    sandPct,
    siltPct,
    textureClass: region?.soilType || classifyTexture(clayPct, sandPct),
    fertilityHint: inferFertility(11.5, ph),
    source: 'Regional AEZ Baseline (Offline Sample)',
    updatedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    isFallback: true,
  };
}

/**
 * Fetches topsoil (0–5 cm) properties from the keyless ISRIC SoilGrids v2.0 REST API,
 * falling back cleanly to regional Bangladesh AEZ baselines if offline or rate-limited.
 */
export async function fetchSoilTelemetry(
  lat: number,
  lng: number,
  region?: BangladeshRegion | null
): Promise<SoilTelemetry> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return getRegionalFallbackSoil(region);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const url =
      `https://rest.isric.org/soilgrids/v2.0/properties/query?lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}` +
      `&property=phh2o&property=soc&property=clay&property=sand&depth=0-5cm&value=mean`;

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`SoilGrids HTTP ${res.status}`);
    const data = await res.json();
    const layers: Array<{ name: string; depths?: Array<{ values?: { mean?: number | null } }> }> =
      data?.properties?.layers ?? [];

    const readVal = (prop: string): number | null => {
      const layer = layers.find((l) => l.name === prop);
      const val = layer?.depths?.[0]?.values?.mean;
      return typeof val === 'number' ? val : null;
    };

    const rawPh = readVal('phh2o'); // pH * 10
    const rawSoc = readVal('soc'); // dg/kg -> /10 = g/kg
    const rawClay = readVal('clay'); // g/kg -> /10 = %
    const rawSand = readVal('sand'); // g/kg -> /10 = %

    if (rawPh === null && rawClay === null) {
      return getRegionalFallbackSoil(region);
    }

    const ph = rawPh !== null ? Number((rawPh / 10).toFixed(1)) : 6.3;
    const organicCarbonGKg = rawSoc !== null ? Number((rawSoc / 10).toFixed(1)) : 11.5;
    const clayPct = rawClay !== null ? Math.round(rawClay / 10) : 24;
    const sandPct = rawSand !== null ? Math.round(rawSand / 10) : 26;
    const siltPct = Math.max(0, 100 - clayPct - sandPct);

    return {
      ph,
      organicCarbonGKg,
      clayPct,
      sandPct,
      siltPct,
      textureClass: classifyTexture(clayPct, sandPct),
      fertilityHint: inferFertility(organicCarbonGKg, ph),
      source: 'ISRIC SoilGrids v2.0 (0–5 cm)',
      updatedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      isFallback: false,
    };
  } catch {
    return getRegionalFallbackSoil(region);
  }
}
