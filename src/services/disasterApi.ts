import { BANGLADESH_REGIONS } from '../data/bangladeshRegions';
import { RIVER_STATIONS } from '../data/rivers';
import { StationReading } from './riverApi';

export type HazardType =
  | 'Heavy Rain'
  | 'Flash Flood'
  | 'River Flood'
  | 'Cyclone / Storm'
  | 'Thunderstorm'
  | 'Heat Wave'
  | 'Cold Wave';

export type Severity = 'Advisory' | 'Watch' | 'Warning' | 'Severe';

export interface AlertLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  coastal: boolean;
  flashFloodProne: boolean;
}

export interface DisasterAlert {
  id: string;
  locationId: string;
  locationName: string;
  lat: number;
  lng: number;
  hazard: HazardType;
  severity: Severity;
  date: string;
  dateLabel: string;
  headline: string;
  detail: string;
  farmerActions: string[];
  signal?: number;
}

export interface LocationOutlook {
  location: AlertLocation;
  days: {
    date: string;
    rain: number;
    rainProb: number;
    gust: number;
    tMax: number;
    tMin: number;
    code: number;
  }[];
}

const EXTRA_LOCATIONS: AlertLocation[] = [
  { id: 'coxsbazar', name: "Cox's Bazar", lat: 21.43, lng: 91.98, coastal: true, flashFloodProne: false },
  { id: 'kuakata', name: 'Patuakhali (Kuakata)', lat: 21.82, lng: 90.12, coastal: true, flashFloodProne: false },
  { id: 'bhola', name: 'Bhola', lat: 22.69, lng: 90.65, coastal: true, flashFloodProne: false },
  { id: 'satkhira', name: 'Satkhira', lat: 22.72, lng: 89.07, coastal: true, flashFloodProne: false },
  { id: 'noakhali', name: 'Noakhali', lat: 22.87, lng: 91.1, coastal: true, flashFloodProne: false },
  { id: 'kurigram', name: 'Kurigram', lat: 25.81, lng: 89.64, coastal: false, flashFloodProne: false },
  { id: 'gaibandha', name: 'Gaibandha', lat: 25.33, lng: 89.54, coastal: false, flashFloodProne: false },
  { id: 'netrokona', name: 'Netrokona', lat: 24.88, lng: 90.73, coastal: false, flashFloodProne: true },
  { id: 'chuadanga', name: 'Chuadanga', lat: 23.64, lng: 88.84, coastal: false, flashFloodProne: false },
];

export const ALERT_LOCATIONS: AlertLocation[] = [
  ...BANGLADESH_REGIONS.map((r) => ({
    id: r.id,
    name: r.name,
    lat: r.lat,
    lng: r.lng,
    coastal: r.climateRisk === 'Cyclone' || r.climateRisk === 'Salinity',
    flashFloodProne: r.climateRisk === 'Flash Flood',
  })),
  ...EXTRA_LOCATIONS,
];

export const SEVERITY_RANK: Record<Severity, number> = { Advisory: 1, Watch: 2, Warning: 3, Severe: 4 };

export const SEVERITY_COLORS: Record<Severity, string> = {
  Advisory: '#0284c7',
  Watch: '#d97706',
  Warning: '#ea580c',
  Severe: '#dc2626',
};

const ACTIONS: Record<HazardType, string[]> = {
  'Heavy Rain': [
    'Clear field drains and keep seedbeds raised.',
    'Postpone fertilizer and pesticide spraying until rain stops.',
    'Harvest mature crops and store grain in a dry place.',
  ],
  'Flash Flood': [
    'Harvest Boro rice at 80% maturity if a flash flood is forecast.',
    'Move seed stock, fertilizer and livestock to higher ground.',
    'Follow local union parishad and DAE announcements.',
  ],
  'River Flood': [
    'Shift livestock and stored grain to raised platforms or shelters.',
    'Prepare floating seedbeds (dapog) for re-transplanting Aman.',
    'Avoid crossing swollen channels by boat at night.',
  ],
  'Cyclone / Storm': [
    'Harvest ripe crops and secure stored grain before landfall.',
    'Tie down banana, papaya and other tall crops; protect seedlings.',
    'Follow port signals and move to the nearest cyclone shelter if advised.',
  ],
  Thunderstorm: [
    'Avoid working in open fields during lightning.',
    'Do not shelter under isolated trees; stay away from metal tools.',
    'Bring livestock indoors before storms.',
  ],
  'Heat Wave': [
    'Irrigate in the early morning or evening to cut evaporation.',
    'Keep 3–5 cm standing water in rice fields during flowering.',
    'Provide shade and drinking water for livestock and workers.',
  ],
  'Cold Wave': [
    'Cover Boro seedbeds with polythene at night and drain cold water in the morning.',
    'Watch potato and mustard for late blight and aphids in fog.',
    'Keep livestock warm and dry.',
  ],
};

function dateLabel(iso: string): string {
  const today = new Date().toISOString().slice(0, 10);
  if (iso === today) return 'Today';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
}

/** Indicative maritime port signal from forecast gusts (km/h). */
function portSignal(gust: number): number | undefined {
  if (gust >= 118) return 10;
  if (gust >= 89) return 8;
  if (gust >= 62) return 5;
  if (gust >= 51) return 4;
  if (gust >= 40) return 3;
  return undefined;
}

export async function fetchLocationOutlooks(): Promise<LocationOutlook[]> {
  const lats = ALERT_LOCATIONS.map((l) => l.lat).join(',');
  const lngs = ALERT_LOCATIONS.map((l) => l.lng).join(',');
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
    `&daily=precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min,weather_code` +
    `&timezone=Asia%2FDhaka&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather warning service is unavailable right now.');
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];

  return ALERT_LOCATIONS.map((location, idx) => {
    const d = list[idx]?.daily ?? {};
    const times: string[] = d.time ?? [];
    return {
      location,
      days: times.map((t, i) => ({
        date: t,
        rain: Number(d.precipitation_sum?.[i] ?? 0),
        rainProb: Number(d.precipitation_probability_max?.[i] ?? 0),
        gust: Number(d.wind_gusts_10m_max?.[i] ?? 0),
        tMax: Number(d.temperature_2m_max?.[i] ?? 0),
        tMin: Number(d.temperature_2m_min?.[i] ?? 0),
        code: Number(d.weather_code?.[i] ?? 0),
      })),
    };
  });
}

function push(
  list: DisasterAlert[],
  loc: AlertLocation,
  hazard: HazardType,
  severity: Severity,
  date: string,
  headline: string,
  detail: string,
  signal?: number
) {
  list.push({
    id: `${loc.id}-${hazard}-${date}`,
    locationId: loc.id,
    locationName: loc.name,
    lat: loc.lat,
    lng: loc.lng,
    hazard,
    severity,
    date,
    dateLabel: dateLabel(date),
    headline,
    detail,
    farmerActions: ACTIONS[hazard],
    signal,
  });
}

/**
 * Generates hazard alerts using Bangladesh Meteorological Department style thresholds:
 * heavy rain 44–88 mm/day, very heavy ≥ 89 mm; heat wave 36–37.9 / 38–39.9 / ≥ 40 °C;
 * cold wave 8–10 / 6–7.9 / < 6 °C.
 */
export function generateAlerts(
  outlooks: LocationOutlook[],
  riverReadings: Record<string, StationReading>
): DisasterAlert[] {
  const alerts: DisasterAlert[] = [];

  outlooks.forEach(({ location: loc, days }) => {
    // Worst day per hazard only, to keep the feed readable
    let rainDay: (typeof days)[number] | null = null;
    let heatDay: (typeof days)[number] | null = null;
    let coldDay: (typeof days)[number] | null = null;
    let windDay: (typeof days)[number] | null = null;
    let stormDay: (typeof days)[number] | null = null;

    days.forEach((d) => {
      if (d.rain >= 44 && (!rainDay || d.rain > rainDay.rain)) rainDay = d;
      if (d.tMax >= 36 && (!heatDay || d.tMax > heatDay.tMax)) heatDay = d;
      if (d.tMin <= 10 && (!coldDay || d.tMin < coldDay.tMin)) coldDay = d;
      if (d.gust >= 50 && (!windDay || d.gust > windDay.gust)) windDay = d;
      if (d.code >= 95 && !stormDay) stormDay = d;
    });

    if (rainDay) {
      const r = rainDay as (typeof days)[number];
      const sev: Severity = r.rain >= 150 ? 'Severe' : r.rain >= 89 ? 'Warning' : 'Watch';
      push(alerts, loc, 'Heavy Rain', sev, r.date,
        `${r.rain >= 89 ? 'Very heavy' : 'Heavy'} rainfall expected (${r.rain.toFixed(0)} mm)`,
        `Forecast rainfall of ${r.rain.toFixed(0)} mm with ${r.rainProb}% probability. Waterlogging likely in low-lying fields.`);
    }

    // Flash flood: 3-day cumulative rain in haor / hill areas
    if (loc.flashFloodProne) {
      let best = 0;
      let bestDate = days[0]?.date;
      for (let i = 0; i + 2 < days.length; i++) {
        const sum = days[i].rain + days[i + 1].rain + days[i + 2].rain;
        if (sum > best) {
          best = sum;
          bestDate = days[i].date;
        }
      }
      if (best >= 80 && bestDate) {
        const sev: Severity = best >= 200 ? 'Severe' : best >= 130 ? 'Warning' : 'Watch';
        push(alerts, loc, 'Flash Flood', sev, bestDate,
          `Flash flood risk: ${best.toFixed(0)} mm over 3 days`,
          'Heavy rain over the haor basin and upstream hills can raise rivers within hours.');
      }
    }

    if (windDay) {
      const w = windDay as (typeof days)[number];
      const signal = loc.coastal ? portSignal(w.gust) : undefined;
      const sev: Severity = w.gust >= 89 ? 'Severe' : w.gust >= 62 ? 'Warning' : loc.coastal ? 'Watch' : 'Advisory';
      push(alerts, loc, 'Cyclone / Storm', sev, w.date,
        `${w.gust >= 62 ? 'Storm-force' : 'Strong'} wind gusts up to ${w.gust.toFixed(0)} km/h`,
        loc.coastal
          ? `Coastal winds may cause rough seas and tidal surge.${signal ? ` Indicative port signal ${signal}.` : ''}`
          : 'Gusty winds may cause lodging of rice and damage to tall crops.',
        signal);
    }

    if (stormDay) {
      const s = stormDay as (typeof days)[number];
      push(alerts, loc, 'Thunderstorm', s.rain >= 30 ? 'Warning' : 'Watch', s.date,
        'Thunderstorm with lightning likely',
        'Kalbaishakhi-type thunderstorm conditions forecast. Lightning is a serious risk for field workers.');
    }

    if (heatDay) {
      const h = heatDay as (typeof days)[number];
      const sev: Severity = h.tMax >= 40 ? 'Severe' : h.tMax >= 38 ? 'Warning' : 'Watch';
      push(alerts, loc, 'Heat Wave', sev, h.date,
        `${h.tMax >= 40 ? 'Severe' : h.tMax >= 38 ? 'Moderate' : 'Mild'} heat wave (${h.tMax.toFixed(1)}°C)`,
        'High temperatures can cause rice spikelet sterility and heat stress in livestock.');
    }

    if (coldDay) {
      const c = coldDay as (typeof days)[number];
      const sev: Severity = c.tMin < 6 ? 'Severe' : c.tMin < 8 ? 'Warning' : 'Watch';
      push(alerts, loc, 'Cold Wave', sev, c.date,
        `${c.tMin < 6 ? 'Severe' : c.tMin < 8 ? 'Moderate' : 'Mild'} cold wave (${c.tMin.toFixed(1)}°C)`,
        'Cold injury risk for Boro seedlings; dense fog may spread late blight in potato.');
    }
  });

  // River flood alerts from gauge stations
  RIVER_STATIONS.forEach((st) => {
    const r = riverReadings[st.id];
    if (!r || r.status === 'Normal') return;
    const sev: Severity = r.status === 'Danger' ? 'Severe' : r.status === 'Warning' ? 'Warning' : 'Advisory';
    alerts.push({
      id: `river-${st.id}`,
      locationId: st.id,
      locationName: `${st.name} (${st.riverName})`,
      lat: st.lat,
      lng: st.lng,
      hazard: 'River Flood',
      severity: sev,
      date: r.forecastPeakDate,
      dateLabel: dateLabel(r.forecastPeakDate),
      headline:
        r.status === 'Rising'
          ? `${st.riverName} rising ${r.trendPct}% over the coming days`
          : `${st.riverName} above ${r.status.toLowerCase()} level`,
      detail: `Current flow ${r.current.toLocaleString()} m³/s, forecast peak ${r.forecastPeak.toLocaleString()} m³/s.`,
      farmerActions: ACTIONS['River Flood'],
    });
  });

  return alerts.sort(
    (a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] || a.date.localeCompare(b.date)
  );
}
