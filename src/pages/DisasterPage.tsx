import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RIVER_STATIONS } from '../data/rivers';
import { DisasterAlert, fetchLocationOutlooks, generateAlerts, SEVERITY_COLORS, SEVERITY_RANK, Severity } from '../services/disasterApi';
import { fetchRiverReadings } from '../services/riverApi';

export function DisasterPage() {
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'All' | Severity>('All');
  async function refresh() {
    setLoading(true); setError('');
    try {
      const [outlooks, riverReadings] = await Promise.all([fetchLocationOutlooks(), fetchRiverReadings(RIVER_STATIONS)]);
      setAlerts(generateAlerts(outlooks, riverReadings));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not refresh hazard outlooks.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  const shown = useMemo(() => (filter === 'All' ? alerts : alerts.filter(a => a.severity === filter)), [alerts, filter]);
  const counts = useMemo(() => Object.fromEntries((['Severe','Warning','Watch','Advisory'] as Severity[]).map(s => [s, alerts.filter(a => a.severity === s).length])) as Record<Severity, number>, [alerts]);
  return <>
    <PageHeader crumb="Disaster Alerts" eyebrow="Preparedness for farms" title="Weather and river risk outlook" subtitle="Seven-day hazard screening across Bangladesh, paired with practical field actions. Forecast signals can change; follow official warnings." image="https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=1800&q=85"><button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-[#F4C430] px-4 py-2.5 text-xs font-bold text-[#141A17] disabled:opacity-60"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />{loading ? 'Updating outlook' : 'Refresh outlook'}</button></PageHeader>
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{(['Severe','Warning','Watch','Advisory'] as Severity[]).map(s => <div key={s} className="rounded-md border border-slate-200 p-4"><span className="text-[10px] font-bold uppercase tracking-wider" style={{color: SEVERITY_COLORS[s]}}>{s}</span><p className="mt-1 text-2xl font-bold">{counts[s] ?? 0}</p></div>)}</div>
      {error && <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-semibold">Live outlook could not be refreshed</p><p className="mt-1 text-xs">{error} Showing the last successfully loaded outlook, if available.</p></div>}
      <div className="mb-4 flex flex-wrap items-center gap-2">{(['All','Severe','Warning','Watch','Advisory'] as const).map(s => <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === s ? 'bg-[#141A17] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{s}{s !== 'All' ? ` · ${counts[s] ?? 0}` : ` · ${alerts.length}`}</button>)}</div>
      {loading && !alerts.length ? <div className="py-16 text-center text-sm text-slate-500">Checking weather and river forecasts…</div> : !shown.length ? <div className="rounded-md border border-emerald-200 bg-emerald-50 p-8 text-center"><ShieldCheck className="mx-auto h-8 w-8 text-emerald-700"/><h2 className="mt-3 font-bold">No matching alerts</h2><p className="mt-1 text-xs text-slate-600">No forecast signals meet the selected thresholds at this time.</p></div> : <div className="grid gap-4 md:grid-cols-2">{shown.map(a => <AlertCard key={a.id} alert={a}/>)}</div>}
      <p className="mt-6 text-[11px] leading-relaxed text-slate-500">This is an indicative forecast screening tool, not an official warning service. For emergencies call 999; for disaster early warning call 1090; for farming advice call 16123.</p>
    </section>
  </>;
}

function AlertCard({ alert }: { alert: DisasterAlert }) {
  return <article className="rounded-md border border-slate-200 bg-white p-4"><div className="flex items-start gap-3"><span className="mt-0.5 rounded-md p-2" style={{backgroundColor: `${SEVERITY_COLORS[alert.severity]}18`, color: SEVERITY_COLORS[alert.severity]}}><AlertTriangle className="h-4 w-4"/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-extrabold uppercase tracking-wider" style={{color: SEVERITY_COLORS[alert.severity]}}>{alert.severity}</span><span className="text-[10px] text-slate-400">{alert.hazard}</span><span className="ml-auto text-[10px] text-slate-500">{alert.dateLabel}</span></div><h2 className="mt-1 text-sm font-bold">{alert.headline}</h2><p className="mt-1 text-xs leading-relaxed text-slate-600">{alert.locationName} · {alert.detail}</p>{alert.signal && <p className="mt-2 inline-flex rounded bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700">Indicative port signal {alert.signal}</p>}</div></div><div className="mt-4 border-t border-slate-100 pt-3"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Farmer actions</p><ul className="mt-2 space-y-1">{alert.farmerActions.map(action => <li key={action} className="flex gap-2 text-[11px] leading-relaxed text-slate-700"><span className="text-emerald-700">•</span>{action}</li>)}</ul></div></article>;
}
