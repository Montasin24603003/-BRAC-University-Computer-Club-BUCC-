import { RiverStation } from '../data/rivers';

export type RiverStatus = 'Normal' | 'Rising' | 'Warning' | 'Danger';

export interface StationReading {
  stationId: string;
  current: number;
  forecastPeak: number;
  forecastPeakDate: string;
  trendPct: number; // % change from today to forecast peak
  status: RiverStatus;
  series: { date: string; label: string; discharge: number; upper: number; isForecast: boolean }[];
}

function classify(station: RiverStation, current: number, peak: number): RiverStatus {
  const top = Math.max(current, peak);
  if (top >= station.dangerFlow) return 'Danger';
  if (top >= station.warningFlow) return 'Warning';
  if (current > 0 && peak / current >= 1.25) return 'Rising';
  return 'Normal';
}

/** Batch river discharge (past 7 days + 14-day forecast) for all gauge stations. */
export async function fetchRiverReadings(
  stations: RiverStation[]
): Promise<Record<string, StationReading>> {
  const lats = stations.map((s) => s.lat).join(',');
  const lngs = stations.map((s) => s.lng).join(',');
  const url =
    `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lngs}` +
    `&daily=river_discharge,river_discharge_max&past_days=7&forecast_days=14`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('River discharge service is unavailable right now.');
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];

  const todayIso = new Date().toISOString().slice(0, 10);
  const out: Record<string, StationReading> = {};

  stations.forEach((station, idx) => {
    const d = list[idx]?.daily;
    if (!d?.time) return;
    const times: string[] = d.time;
    const flows: number[] = (d.river_discharge ?? []).map((v: number | null) => Number(v ?? 0));
    const uppers: number[] = (d.river_discharge_max ?? flows).map((v: number | null) => Number(v ?? 0));

    let todayIdx = times.indexOf(todayIso);
    if (todayIdx < 0) todayIdx = Math.min(7, times.length - 1);

    const current = flows[todayIdx] ?? 0;
    let peak = current;
    let peakDate = times[todayIdx];
    for (let i = todayIdx; i < flows.length; i++) {
      if (flows[i] > peak) {
        peak = flows[i];
        peakDate = times[i];
      }
    }

    out[station.id] = {
      stationId: station.id,
      current: Math.round(current),
      forecastPeak: Math.round(peak),
      forecastPeakDate: peakDate,
      trendPct: current > 0 ? Math.round(((peak - current) / current) * 100) : 0,
      status: classify(station, current, peak),
      series: times.map((t, i) => ({
        date: t,
        label: new Date(t + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        discharge: Math.round(flows[i] ?? 0),
        upper: Math.round(uppers[i] ?? flows[i] ?? 0),
        isForecast: i > todayIdx,
      })),
    };
  });

  return out;
}

export const STATUS_COLORS: Record<RiverStatus, string> = {
  Normal: '#15803d',
  Rising: '#d97706',
  Warning: '#ea580c',
  Danger: '#dc2626',
};
