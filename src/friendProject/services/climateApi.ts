import { CLIMATE_API_CONFIG } from '../config/apiConfig';

export type DivisionId =
  | 'dhaka'
  | 'chattogram'
  | 'rajshahi'
  | 'khulna'
  | 'barishal'
  | 'sylhet'
  | 'rangpur'
  | 'mymensingh';

export interface DivisionMeta {
  id: DivisionId;
  name: string;
  bnName: string;
  lat: number;
  lon: number;
  baselineTempC: number;
  baselineRainMm: number;
  /** Simplified geographic polygon [lon, lat] for 3D extrusion */
  polygon: [number, number][];
  elevationM: number;
  primaryRisk: 'Heatwave & Urban Island' | 'Cyclone & Storm Surge' | 'Severe Drought' | 'Salinity Intrusion' | 'Coastal Flooding' | 'Flash Floods' | 'Cold Wave & Drought' | 'Riverbank Erosion';
}

export interface YearlyClimatePoint {
  year: number;
  avgTempC: number;
  tempAnomalyC: number;
  annualRainfallMm: number;
  rainfallDeltaPct: number;
  seaLevelRiseMm: number;
  heatwaveDays: number;
  droughtRiskIndex: number; // 0 - 100
  floodRiskIndex: number;   // 0 - 100
  source: 'live-api' | 'baseline-model' | 'custom-api';
  lastSynced?: string;
}

export interface DivisionClimateSnapshot extends DivisionMeta {
  metrics: YearlyClimatePoint;
}

export interface NationalYearlySummary {
  year: number;
  avgTempC: number;
  tempAnomalyC: number;
  annualRainfallMm: number;
  seaLevelRiseMm: number;
  heatwaveDays: number;
  climateStressScore: number; // 0 - 100
  divisions: DivisionClimateSnapshot[];
  source: 'live-api' | 'baseline-model' | 'custom-api';
}

/**
 * 8 Administrative Divisions of Bangladesh with accurate coordinates
 * and simplified geographic boundaries for 3D extruded rendering.
 */
export const BANGLADESH_DIVISIONS: DivisionMeta[] = [
  {
    id: 'rangpur',
    name: 'Rangpur',
    bnName: 'রংপুর',
    lat: 25.7439,
    lon: 89.2752,
    baselineTempC: 24.6,
    baselineRainMm: 2150,
    elevationM: 34,
    primaryRisk: 'Cold Wave & Drought',
    polygon: [
      [88.18, 26.62],
      [88.95, 26.48],
      [89.82, 26.22],
      [89.92, 25.42],
      [89.45, 25.18],
      [88.62, 25.25],
      [88.12, 25.88],
    ],
  },
  {
    id: 'rajshahi',
    name: 'Rajshahi',
    bnName: 'রাজশাহী',
    lat: 24.3745,
    lon: 88.6042,
    baselineTempC: 25.6,
    baselineRainMm: 1480,
    elevationM: 23,
    primaryRisk: 'Severe Drought',
    polygon: [
      [88.02, 25.18],
      [88.62, 25.25],
      [89.45, 25.18],
      [89.72, 24.48],
      [89.55, 23.85],
      [88.78, 23.98],
      [88.05, 24.55],
    ],
  },
  {
    id: 'mymensingh',
    name: 'Mymensingh',
    bnName: 'ময়মনসিংহ',
    lat: 24.7471,
    lon: 90.4203,
    baselineTempC: 25.1,
    baselineRainMm: 2280,
    elevationM: 19,
    primaryRisk: 'Riverbank Erosion',
    polygon: [
      [89.72, 25.38],
      [90.88, 25.25],
      [91.15, 24.62],
      [90.68, 24.18],
      [89.82, 24.22],
      [89.58, 24.85],
    ],
  },
  {
    id: 'sylhet',
    name: 'Sylhet',
    bnName: 'সিলেট',
    lat: 24.8949,
    lon: 91.8687,
    baselineTempC: 24.8,
    baselineRainMm: 3920,
    elevationM: 35,
    primaryRisk: 'Flash Floods',
    polygon: [
      [90.88, 25.25],
      [92.42, 25.18],
      [92.52, 24.32],
      [91.78, 23.95],
      [91.15, 24.25],
      [91.15, 24.62],
    ],
  },
  {
    id: 'dhaka',
    name: 'Dhaka',
    bnName: 'ঢাকা',
    lat: 23.8103,
    lon: 90.4125,
    baselineTempC: 25.9,
    baselineRainMm: 2040,
    elevationM: 12,
    primaryRisk: 'Heatwave & Urban Island',
    polygon: [
      [89.55, 24.28],
      [90.68, 24.18],
      [91.15, 24.25],
      [90.98, 23.38],
      [90.22, 23.12],
      [89.48, 23.42],
      [89.55, 23.85],
    ],
  },
  {
    id: 'khulna',
    name: 'Khulna',
    bnName: 'খুলনা',
    lat: 22.8456,
    lon: 89.5403,
    baselineTempC: 26.2,
    baselineRainMm: 1810,
    elevationM: 8,
    primaryRisk: 'Salinity Intrusion',
    polygon: [
      [88.78, 23.98],
      [89.55, 23.85],
      [89.88, 23.18],
      [89.85, 21.75],
      [89.02, 21.68],
      [88.58, 22.75],
    ],
  },
  {
    id: 'barishal',
    name: 'Barishal',
    bnName: 'বরিশাল',
    lat: 22.701,
    lon: 90.3535,
    baselineTempC: 26.0,
    baselineRainMm: 2190,
    elevationM: 5,
    primaryRisk: 'Coastal Flooding',
    polygon: [
      [89.88, 23.18],
      [90.75, 23.15],
      [90.95, 22.15],
      [90.45, 21.82],
      [89.85, 21.95],
    ],
  },
  {
    id: 'chattogram',
    name: 'Chattogram',
    bnName: 'চট্টগ্রাম',
    lat: 22.3569,
    lon: 91.7832,
    baselineTempC: 25.8,
    baselineRainMm: 2890,
    elevationM: 28,
    primaryRisk: 'Cyclone & Storm Surge',
    polygon: [
      [90.98, 23.95],
      [91.78, 23.95],
      [92.48, 23.28],
      [92.62, 21.45],
      [92.25, 20.85],
      [91.62, 21.85],
      [90.95, 22.75],
    ],
  },
];

// Cache for live API results: key = `${divisionId}-${year}`
const liveCache = new Map<string, YearlyClimatePoint>();

/**
 * Deterministic climate trend generator grounded in Bangladesh BMD/World Bank
 * historical trajectories (1990–2026) used as instant baseline & offline fallback.
 */
export function computeBaselineYearlyPoint(div: DivisionMeta, year: number): YearlyClimatePoint {
  const yearsSince1990 = year - 1990;
  // ~0.036°C/year warming acceleration + realistic ENSO cycle oscillation
  const ensoCycle = Math.sin((year - 1991) * 1.45) * 0.18 + Math.cos((year - 1995) * 0.7) * 0.1;
  const regionalWarmingFactor =
    div.id === 'rajshahi' || div.id === 'dhaka' ? 1.18 : div.id === 'khulna' ? 1.08 : 0.96;

  const tempAnomalyC = Number(
    (yearsSince1990 * 0.037 * regionalWarmingFactor + ensoCycle * 0.55).toFixed(2)
  );
  const avgTempC = Number((div.baselineTempC + tempAnomalyC).toFixed(2));

  // Rainfall: Western divisions (Rajshahi/Khulna) drying slightly, Northeast (Sylhet) intensifying
  const rainTrendPerYear =
    div.id === 'rajshahi' ? -0.32 : div.id === 'sylhet' ? 0.52 : div.id === 'chattogram' ? 0.35 : 0.18;
  const rainNoise = Math.sin(year * 1.9 + div.lat) * 6.5;
  const rainfallDeltaPct = Number((yearsSince1990 * rainTrendPerYear + rainNoise).toFixed(1));
  const annualRainfallMm = Math.round(div.baselineRainMm * (1 + rainfallDeltaPct / 100));

  // Sea-level rise in Bay of Bengal (~3.8 mm/yr accelerating)
  const seaLevelRiseMm = Number((yearsSince1990 * 3.85 + Math.pow(Math.max(0, yearsSince1990 - 15), 1.25) * 0.9).toFixed(1));

  // Heatwave days (>36°C)
  const baseHeatDays = div.id === 'rajshahi' ? 14 : div.id === 'dhaka' ? 11 : div.id === 'khulna' ? 12 : 6;
  const heatwaveDays = Math.max(
    2,
    Math.round(baseHeatDays + yearsSince1990 * 0.85 + Math.max(0, tempAnomalyC) * 9)
  );

  const droughtBase = div.id === 'rajshahi' ? 54 : div.id === 'rangpur' ? 42 : div.id === 'khulna' ? 38 : 22;
  const droughtRiskIndex = Math.min(
    98,
    Math.max(12, Math.round(droughtBase + yearsSince1990 * 0.72 - rainfallDeltaPct * 0.45))
  );

  const floodBase = div.id === 'sylhet' ? 56 : div.id === 'barishal' ? 52 : div.id === 'chattogram' ? 46 : 34;
  const floodRiskIndex = Math.min(
    98,
    Math.max(15, Math.round(floodBase + yearsSince1990 * 0.68 + Math.max(0, rainfallDeltaPct) * 0.55))
  );

  return {
    year,
    avgTempC,
    tempAnomalyC,
    annualRainfallMm,
    rainfallDeltaPct,
    seaLevelRiseMm,
    heatwaveDays,
    droughtRiskIndex,
    floodRiskIndex,
    source: 'baseline-model',
  };
}

/**
 * Fetches live historical or current-year climate data from Open-Meteo API
 * (or custom backend if configured in CLIMATE_API_CONFIG.CUSTOM_BACKEND_URL).
 */
export async function fetchDivisionClimateForYear(
  div: DivisionMeta,
  year: number,
  customEndpoint?: string
): Promise<YearlyClimatePoint> {
  const cacheKey = `${customEndpoint || 'default'}:${div.id}:${year}`;
  const cached = liveCache.get(cacheKey);
  if (cached) return cached;

  const activeCustomUrl = customEndpoint?.trim() || CLIMATE_API_CONFIG.CUSTOM_BACKEND_URL;

  // 1. Custom User Backend API support
  if (activeCustomUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CLIMATE_API_CONFIG.TIMEOUT_MS);
      const url = `${activeCustomUrl}?division=${encodeURIComponent(div.id)}&year=${year}&lat=${div.lat}&lon=${div.lon}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const baseline = computeBaselineYearlyPoint(div, year);
        const point: YearlyClimatePoint = {
          ...baseline,
          avgTempC: typeof data.avgTempC === 'number' ? data.avgTempC : baseline.avgTempC,
          tempAnomalyC: typeof data.tempAnomalyC === 'number' ? data.tempAnomalyC : baseline.tempAnomalyC,
          annualRainfallMm: typeof data.annualRainfallMm === 'number' ? data.annualRainfallMm : baseline.annualRainfallMm,
          seaLevelRiseMm: typeof data.seaLevelRiseMm === 'number' ? data.seaLevelRiseMm : baseline.seaLevelRiseMm,
          heatwaveDays: typeof data.heatwaveDays === 'number' ? data.heatwaveDays : baseline.heatwaveDays,
          droughtRiskIndex: typeof data.droughtRiskIndex === 'number' ? data.droughtRiskIndex : baseline.droughtRiskIndex,
          floodRiskIndex: typeof data.floodRiskIndex === 'number' ? data.floodRiskIndex : baseline.floodRiskIndex,
          source: 'custom-api',
          lastSynced: new Date().toISOString(),
        };
        liveCache.set(cacheKey, point);
        return point;
      }
    } catch {
      // Fall through to Open-Meteo or baseline
    }
  }

  // 2. Public Open-Meteo Historical Archive API
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CLIMATE_API_CONFIG.TIMEOUT_MS);

    const currentYear = new Date().getFullYear();
    const safeEndYear = Math.min(year, currentYear);
    const startDate = `${safeEndYear}-01-01`;
    // For current year, query up to yesterday or mid-year
    const endDate =
      safeEndYear >= currentYear
        ? new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10)
        : `${safeEndYear}-12-31`;

    const url = `${CLIMATE_API_CONFIG.OPEN_METEO_ARCHIVE_URL}?latitude=${div.lat}&longitude=${div.lon}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_mean,temperature_2m_max,precipitation_sum&timezone=Asia%2FDhaka`;

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const json = await res.json();

    const temps: (number | null)[] = json?.daily?.temperature_2m_mean || [];
    const maxTemps: (number | null)[] = json?.daily?.temperature_2m_max || [];
    const rains: (number | null)[] = json?.daily?.precipitation_sum || [];

    const validTemps = temps.filter((v): v is number => typeof v === 'number');
    const validMax = maxTemps.filter((v): v is number => typeof v === 'number');
    const validRains = rains.filter((v): v is number => typeof v === 'number');

    if (validTemps.length > 30) {
      const avgTempC = Number(
        (validTemps.reduce((a, b) => a + b, 0) / validTemps.length).toFixed(2)
      );
      const tempAnomalyC = Number((avgTempC - div.baselineTempC).toFixed(2));
      const rawRain = validRains.reduce((a, b) => a + b, 0);
      // Scale partial current year if needed
      const scaleFactor = validTemps.length < 340 ? 365 / validTemps.length : 1;
      const annualRainfallMm = Math.round(rawRain * scaleFactor);
      const rainfallDeltaPct = Number(
        (((annualRainfallMm - div.baselineRainMm) / div.baselineRainMm) * 100).toFixed(1)
      );
      const heatwaveDays = Math.round(
        validMax.filter((t) => t >= 36).length * scaleFactor
      );

      const baseline = computeBaselineYearlyPoint(div, year);
      const point: YearlyClimatePoint = {
        ...baseline,
        avgTempC,
        tempAnomalyC,
        annualRainfallMm,
        rainfallDeltaPct,
        heatwaveDays,
        source: 'live-api',
        lastSynced: new Date().toISOString(),
      };
      liveCache.set(cacheKey, point);
      return point;
    }
  } catch {
    // Graceful fallback to baseline model
  }

  const fallback = computeBaselineYearlyPoint(div, year);
  liveCache.set(cacheKey, fallback);
  return fallback;
}

/**
 * Computes instant synchronous national summary for smooth 60fps slider scrubbing.
 */
export function getInstantNationalSummary(year: number): NationalYearlySummary {
  const divisions: DivisionClimateSnapshot[] = BANGLADESH_DIVISIONS.map((div) => {
    const cached = liveCache.get(`default:${div.id}:${year}`);
    return {
      ...div,
      metrics: cached || computeBaselineYearlyPoint(div, year),
    };
  });

  const avgTempC = Number(
    (divisions.reduce((acc, d) => acc + d.metrics.avgTempC, 0) / divisions.length).toFixed(2)
  );
  const tempAnomalyC = Number(
    (divisions.reduce((acc, d) => acc + d.metrics.tempAnomalyC, 0) / divisions.length).toFixed(2)
  );
  const annualRainfallMm = Math.round(
    divisions.reduce((acc, d) => acc + d.metrics.annualRainfallMm, 0) / divisions.length
  );
  const seaLevelRiseMm = Number(
    (divisions.reduce((acc, d) => acc + d.metrics.seaLevelRiseMm, 0) / divisions.length).toFixed(1)
  );
  const heatwaveDays = Math.round(
    divisions.reduce((acc, d) => acc + d.metrics.heatwaveDays, 0) / divisions.length
  );
  const climateStressScore = Math.min(
    99,
    Math.round(
      divisions.reduce(
        (acc, d) => acc + (d.metrics.droughtRiskIndex + d.metrics.floodRiskIndex) / 2,
        0
      ) / divisions.length
    )
  );

  const anyLive = divisions.some((d) => d.metrics.source === 'live-api');
  const anyCustom = divisions.some((d) => d.metrics.source === 'custom-api');

  return {
    year,
    avgTempC,
    tempAnomalyC,
    annualRainfallMm,
    seaLevelRiseMm,
    heatwaveDays,
    climateStressScore,
    divisions,
    source: anyCustom ? 'custom-api' : anyLive ? 'live-api' : 'baseline-model',
  };
}

/**
 * Syncs all 8 divisions for a given year against the live API.
 */
export async function syncNationalYearFromApi(
  year: number,
  customEndpoint?: string
): Promise<NationalYearlySummary> {
  const snapshots = await Promise.all(
    BANGLADESH_DIVISIONS.map(async (div) => ({
      ...div,
      metrics: await fetchDivisionClimateForYear(div, year, customEndpoint),
    }))
  );

  const avgTempC = Number(
    (snapshots.reduce((acc, d) => acc + d.metrics.avgTempC, 0) / snapshots.length).toFixed(2)
  );
  const tempAnomalyC = Number(
    (snapshots.reduce((acc, d) => acc + d.metrics.tempAnomalyC, 0) / snapshots.length).toFixed(2)
  );
  const annualRainfallMm = Math.round(
    snapshots.reduce((acc, d) => acc + d.metrics.annualRainfallMm, 0) / snapshots.length
  );
  const seaLevelRiseMm = Number(
    (snapshots.reduce((acc, d) => acc + d.metrics.seaLevelRiseMm, 0) / snapshots.length).toFixed(1)
  );
  const heatwaveDays = Math.round(
    snapshots.reduce((acc, d) => acc + d.metrics.heatwaveDays, 0) / snapshots.length
  );
  const climateStressScore = Math.min(
    99,
    Math.round(
      snapshots.reduce(
        (acc, d) => acc + (d.metrics.droughtRiskIndex + d.metrics.floodRiskIndex) / 2,
        0
      ) / snapshots.length
    )
  );

  const anyLive = snapshots.some((d) => d.metrics.source === 'live-api');
  const anyCustom = snapshots.some((d) => d.metrics.source === 'custom-api');

  return {
    year,
    avgTempC,
    tempAnomalyC,
    annualRainfallMm,
    seaLevelRiseMm,
    heatwaveDays,
    climateStressScore,
    divisions: snapshots,
    source: anyCustom ? 'custom-api' : anyLive ? 'live-api' : 'baseline-model',
  };
}

