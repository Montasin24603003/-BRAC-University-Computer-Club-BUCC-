import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Activity, RefreshCw, Waves } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RIVERS, RIVER_STATIONS, WATERWAYS } from '../data/rivers';
import { fetchRiverReadings, STATUS_COLORS, StationReading } from '../services/riverApi';
import { createBangladeshMap, createTileLayer } from '../lib/mapUtils';

const money = (n: number) => new Intl.NumberFormat('en-BD').format(n);

export function RiversPage() {
  const mapEl = useRef<HTMLDivElement>(null);
  const [readings, setReadings] = useState<Record<string, StationReading>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('');

  async function refresh() {
    setLoading(true); setError('');
    try { setReadings(await fetchRiverReadings(RIVER_STATIONS)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load river readings.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    if (!mapEl.current) return;
    const map = createBangladeshMap(mapEl.current);
    createTileLayer('street').addTo(map);
    const riverLines = RIVERS.map((river) => L.polyline(river.path, { color: river.color, weight: 3, opacity: 0.78 }).bindTooltip(river.name).addTo(map));
    WATERWAYS.forEach((route) => L.polyline(route.path, { color: '#d99b00', weight: 2, dashArray: '5 6', opacity: 0.8 }).bindTooltip(`${route.name} · ${route.type}`).addTo(map));
    RIVER_STATIONS.forEach((station) => {
      const reading = readings[station.id];
      const color = reading ? STATUS_COLORS[reading.status] : '#64748b';
      const marker = L.circleMarker([station.lat, station.lng], { radius: selected === station.id ? 9 : 6, color: '#fff', weight: 2, fillColor: color, fillOpacity: 0.95 }).addTo(map);
      marker.bindPopup(`<strong>${station.name}</strong><br/>${station.riverName}<br/>${reading ? `${reading.current.toLocaleString()} m³/s · ${reading.status}` : 'Reading unavailable'}`);
      marker.on('click', () => setSelected(station.id));
    });
    return () => { map.remove(); void riverLines; };
  }, [readings, selected]);

  const selectedReading = readings[selected];
  return <>
    <PageHeader crumb="River Ways" eyebrow="Water & transport intelligence" title="Rivers that sustain Bangladesh" subtitle="Explore major river systems, gauge station readings and inland waterways that connect farms to markets." image="https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1800&q=85" />
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">River network & gauge stations</h2><p className="mt-1 text-xs text-slate-500">Modelled discharge · m³/s · past 7 days and 14-day outlook</p></div><button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />{loading ? 'Syncing' : 'Sync readings'}</button></div>
      {error && <p className="mb-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{error} River lines remain available; try syncing again later.</p>}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]"><div ref={mapEl} className="h-[430px] overflow-hidden rounded-lg border border-slate-200" />
        <div className="space-y-3"><div className="grid grid-cols-2 gap-2">{[['Major rivers', String(RIVERS.length)], ['Gauge stations', String(RIVER_STATIONS.length)], ['Waterway routes', String(WATERWAYS.length)], ['Elevated outlooks', String(Object.values(readings).filter(r => r.status !== 'Normal').length)]].map(([label, value]) => <div key={label} className="rounded-md border border-slate-200 p-3"><p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-lg font-bold">{value}</p></div>)}</div>
          <div className="max-h-[320px] overflow-auto rounded-md border border-slate-200">{RIVER_STATIONS.map((st) => { const r = readings[st.id]; return <button key={st.id} onClick={() => { setSelected(st.id); }} className={`flex w-full items-center justify-between border-b border-slate-100 px-3 py-2.5 text-left last:border-0 hover:bg-slate-50 ${selected === st.id ? 'bg-amber-50' : ''}`}><span><span className="block text-xs font-semibold">{st.name}</span><span className="text-[10px] text-slate-500">{st.riverName}</span></span><span className="text-right"><span className="block text-xs font-bold">{r ? money(r.current) : '—'} <small className="font-normal">m³/s</small></span><span className="text-[10px] font-semibold" style={{ color: r ? STATUS_COLORS[r.status] : '#64748b' }}>{r?.status ?? (loading ? 'Loading' : 'Unavailable')}</span></span></button>; })}</div>
        </div></div>
      {selectedReading && <div className="mt-5 rounded-md border border-slate-200 p-4"><div className="flex items-center gap-2"><Activity className="h-4 w-4 text-emerald-700"/><h3 className="text-sm font-bold">Selected gauge outlook</h3><span className="ml-auto text-xs text-slate-500">Forecast peak {money(selectedReading.forecastPeak)} m³/s · {selectedReading.forecastPeakDate}</span></div><div className="mt-3 flex h-24 items-end gap-1">{selectedReading.series.map((p) => <div key={p.date} title={`${p.label}: ${money(p.discharge)} m³/s`} className={`min-w-1 flex-1 rounded-t ${p.isForecast ? 'bg-amber-400' : 'bg-emerald-600'}`} style={{ height: `${Math.max(4, p.discharge / Math.max(1, ...selectedReading.series.map(x => x.discharge)) * 100)}%` }} />)}</div><p className="mt-2 text-[10px] text-slate-500">Past observations in green · forecast in amber</p></div>}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{RIVERS.map((river) => <article key={river.id} className="rounded-md border border-slate-200 p-4"><div className="flex items-center gap-2"><Waves className="h-4 w-4" style={{color: river.color}}/><h3 className="text-sm font-bold">{river.name}</h3></div><p className="mt-2 text-xs leading-relaxed text-slate-600">{river.agriRole}</p><p className="mt-2 text-[11px] text-slate-500">{river.lengthKmInBd} km in Bangladesh · {river.system}</p></article>)}</div>
    </section>
  </>;
}
