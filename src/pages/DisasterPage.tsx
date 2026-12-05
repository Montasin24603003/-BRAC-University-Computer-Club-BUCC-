import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Radio,
  RefreshCw,
  ShieldCheck,
  Waves,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RIVER_STATIONS } from '../data/rivers';
import {
  AlertSourceId,
  ApiSourceStatus,
  DisasterAlert,
  fetchMultiSourceDisasters,
  MarineStation,
  SEVERITY_COLORS,
  Severity,
} from '../services/disasterApi';
import { fetchRiverReadings } from '../services/riverApi';
import { createBangladeshMap, createTileLayer } from '../lib/mapUtils';
import { useLanguage } from '../context/LanguageContext';

const SEV_BN: Record<'All' | Severity, string> = {
  All: 'সব সতর্কতা',
  Severe: 'তীব্র ঝুঁকি',
  Warning: 'সতর্কবার্তা',
  Watch: 'নজরদারি',
  Advisory: 'পরামর্শ',
};

export function DisasterPage() {
  const { bn, t } = useLanguage();
  const mapEl = useRef<HTMLDivElement | null>(null);
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [marine, setMarine] = useState<MarineStation[]>([]);
  const [sources, setSources] = useState<ApiSourceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'All' | Severity>('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | AlertSourceId>('all');

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      let riverOk = true;
      const riverReadings = await fetchRiverReadings(RIVER_STATIONS).catch(() => {
        riverOk = false;
        return {};
      });
      const feed = await fetchMultiSourceDisasters(riverReadings, riverOk);
      setAlerts(feed.alerts);
      setMarine(feed.marineStations);
      setSources(feed.sources);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not refresh multi-source hazard feeds.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const shown = useMemo(
    () =>
      alerts.filter(
        (a) =>
          (filter === 'All' || a.severity === filter) &&
          (sourceFilter === 'all' || a.source === sourceFilter)
      ),
    [alerts, filter, sourceFilter]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        (['Severe', 'Warning', 'Watch', 'Advisory'] as Severity[]).map((s) => [
          s,
          alerts.filter((a) => a.severity === s).length,
        ])
      ) as Record<Severity, number>,
    [alerts]
  );

  // Live Hazard Pin Map
  useEffect(() => {
    if (!mapEl.current) return;
    const map = createBangladeshMap(mapEl.current);
    createTileLayer('street').addTo(map);

    shown.slice(0, 40).forEach((a) => {
      const color = SEVERITY_COLORS[a.severity];
      const marker = L.circleMarker([a.lat, a.lng], {
        radius: a.severity === 'Severe' ? 9 : a.severity === 'Warning' ? 8 : 6.5,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.9,
      }).addTo(map);
      marker.bindPopup(
        `<div style="font-size:12px;max-width:220px;">
          <strong style="color:${color};">${a.severity} · ${a.hazard}</strong><br/>
          <strong>${a.locationName}</strong><br/>
          <span>${bn && a.headlineBn ? a.headlineBn : a.headline}</span><br/>
          <small style="color:#64748b;">${a.sourceLabel}</small>
        </div>`
      );
    });

    return () => {
      map.stop();
      map.off();
      map.remove();
    };
  }, [shown, bn]);

  return (
    <>
      <PageHeader
        crumb={t('Disaster Alerts', 'দুর্যোগ সতর্কতা')}
        eyebrow={t('Multi-Agency Live Hazard Feeds', '৫টি লাইভ আন্তর্জাতিক ও আঞ্চলিক দুর্যোগ API')}
        title={t('Multi-Source Disaster & Weather Early Warning', 'বহুমুখী দুর্যোগ, সমুদ্র ও আবহাওয়া সতর্কতা কেন্দ্র')}
        subtitle={t(
          'Live aggregation from Open-Meteo Weather, GloFAS River Flood, Bay of Bengal Marine Swell, USGS Earthquake Hazards, and NASA EONET Satellite Events — paired with farm protection steps.',
          'ওপেন-মেটিও আবহাওয়া, নদীর বন্যা মডেল (GloFAS), বঙ্গোপসাগরের সামুদ্রিক ঢেউ, ইউএসজিএস ভূমিকম্প এবং নাসা স্যাটেলাইট (EONET) থেকে সরাসরি সংগৃহীত সতর্কতা ও কৃষকের করণীয়।'
        )}
        image="https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=1800&q=85"
      >
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-4 py-2.5 text-xs font-extrabold text-[#123b27] hover:bg-lime-200 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>
            {loading ? t('Syncing 5 live APIs…', '৫টি API যাচাই হচ্ছে…') : t('Sync all 5 APIs', 'সব API হালনাগাদ করুন')}
          </span>
        </button>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {/* Live API Connection Status Strip */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-600" />
              {t('Connected Hazard APIs (Live Browser Feeds)', 'সংযুক্ত লাইভ দুর্যোগ তথ্যসূত্রসমূহ')}
            </span>
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                sourceFilter === 'all' ? 'bg-[#173e2a] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t('Show All Sources', 'সব উৎস দেখুন')} ({alerts.length})
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {sources.map((src) => {
              const active = sourceFilter === src.id;
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setSourceFilter(active ? 'all' : src.id)}
                  className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-[#173e2a] bg-emerald-50/70 ring-1 ring-[#173e2a]'
                      : 'border-slate-200 bg-[#fbfdf9] hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#142b1e]">
                      {src.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                      )}
                      <span className="truncate">{bn ? src.nameBn : src.nameEn}</span>
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-lg font-extrabold text-[#142b1e]">{src.count}</span>
                    <span className="text-[10px] text-slate-400">{src.updatedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bay of Bengal Coastal Wave Telemetry + Live Map */}
        <div className="mb-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#f6faf4] px-4 py-2.5">
              <span className="text-xs font-extrabold text-[#142b1e]">
                {t('Bangladesh & Regional Hazard Map', 'বাংলাদেশ ও পার্শ্ববর্তী অঞ্চলের সতর্কতা মানচিত্র')}
              </span>
              <span className="text-[11px] text-slate-500">
                {shown.length} {t('active signals plotted', 'টি সংকেত চিহ্নিত')}
              </span>
            </div>
            <div ref={mapEl} className="h-[310px] w-full" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <Waves className="h-4 w-4 text-sky-700" />
              <h2 className="text-sm font-extrabold text-[#142b1e]">
                {t('Bay of Bengal Marine Monitor', 'বঙ্গোপসাগর উপকূলীয় ঢেউ পর্যবেক্ষণ')}
              </h2>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {t('Live Open-Meteo Marine API · Wave & 7-day peak height', 'বর্তমান সামুদ্রিক ঢেউ ও ৭ দিনের সর্বোচ্চ উচ্চতা')}
            </p>
            <div className="mt-3 space-y-2.5">
              {marine.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#f8faf7] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#142b1e]">{bn ? m.bnName : m.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {t('Swell:', 'সোয়েল:')} {m.swellHeightM} m · {t('7d Max:', '৭ দিনে সর্বোচ্চ:')} {m.max7dWaveM} m
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                      m.max7dWaveM >= 2.2
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-sky-100 text-sky-900'
                    }`}
                  >
                    {m.waveHeightM} m
                  </span>
                </div>
              ))}
              {!marine.length && !loading && (
                <p className="py-6 text-center text-xs text-slate-400">
                  {t('Marine buoy readings unavailable.', 'সামুদ্রিক তথ্য পাওয়া যায়নি।')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Severity KPI Counters + Filter */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(['Severe', 'Warning', 'Watch', 'Advisory'] as Severity[]).map((s) => (
            <div key={s} className="rounded-2xl border border-slate-200 bg-white p-4">
              <span
                className="text-[11px] font-extrabold uppercase tracking-wider"
                style={{ color: SEVERITY_COLORS[s] }}
              >
                {bn ? SEV_BN[s] : s}
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[#142b1e]">{counts[s] ?? 0}</p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <p className="font-bold">{t('Partial feed warning', 'সংযোগ বার্তা')}</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center gap-2">
          {(['All', 'Severe', 'Warning', 'Watch', 'Advisory'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === s
                  ? 'bg-[#173e2a] text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {bn ? SEV_BN[s] : s} · {s === 'All' ? alerts.length : counts[s] ?? 0}
            </button>
          ))}
        </div>

        {loading && !alerts.length ? (
          <div className="py-16 text-center text-sm font-medium text-slate-500">
            {t(
              'Querying NASA EONET, USGS Seismic, Marine, GloFAS & Weather APIs…',
              'নাসা স্যাটেলাইট, ভূমিকম্প, সমুদ্র, নদী ও আবহাওয়া API বিশ্লেষণ করা হচ্ছে…'
            )}
          </div>
        ) : !shown.length ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center">
            <ShieldCheck className="mx-auto h-9 w-9 text-emerald-700" />
            <h2 className="mt-3 text-base font-extrabold text-[#142b1e]">
              {t('No Matching Alerts for This Filter', 'এই ফিল্টারে কোনো সতর্কতা নেই')}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {t(
                'Switch to "All" above to view all active advisories, seismic events, or satellite observations.',
                'সকল পরামর্শ ও পর্যবেক্ষণ দেখতে উপরে "সব সতর্কতা" নির্বাচন করুন।'
              )}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {shown.map((a) => (
              <AlertCard key={a.id} alert={a} bn={bn} />
            ))}
          </div>
        )}

        <p className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
          {t(
            'Sources: Open-Meteo Forecast, Open-Meteo Marine, GloFAS River Flood, USGS Earthquake Hazards Program, and NASA EONET v3. Indicative decision-support feed — always follow official Bangladesh Meteorological Department (BMD) & FFWC bulletins. Helplines: 1090 (Disaster Warning), 16123 (Krishi Call Center), 999 (Emergency).',
            'তথ্যসূত্র: Open-Meteo আবহাওয়া ও সামুদ্রিক API, GloFAS নদী মডেল, USGS ভূমিকম্প নেটওয়ার্ক এবং NASA EONET স্যাটেলাইট। চূড়ান্ত সরকারি সতর্কবার্তার জন্য বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD) ও বন্যা পূর্বাভাস কেন্দ্রের নির্দেশনা অনুসরণ করুন। হেল্পলাইন: ১০৯০, ১৬১২৩, ৯৯৯।'
          )}
        </p>
      </section>
    </>
  );
}

function AlertCard({ alert, bn }: { alert: DisasterAlert; bn: boolean }) {
  const actions = bn && alert.farmerActionsBn ? alert.farmerActionsBn : alert.farmerActions;
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 rounded-xl p-2.5"
          style={{
            backgroundColor: `${SEVERITY_COLORS[alert.severity]}18`,
            color: SEVERITY_COLORS[alert.severity],
          }}
        >
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[10px] font-extrabold uppercase tracking-wider"
              style={{ color: SEVERITY_COLORS[alert.severity] }}
            >
              {bn ? SEV_BN[alert.severity] : alert.severity}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
              {alert.sourceLabel}
            </span>
            <span className="ml-auto text-[11px] font-medium text-slate-500">{alert.dateLabel}</span>
          </div>
          <h2 className="mt-1.5 text-sm font-extrabold text-[#142b1e]">
            {bn && alert.headlineBn ? alert.headlineBn : alert.headline}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            <strong>{alert.locationName}</strong> · {bn && alert.detailBn ? alert.detailBn : alert.detail}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {alert.signal && (
              <span className="inline-flex rounded-md bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700">
                {bn ? `সম্ভাব্য সংকেত ${alert.signal}` : `Indicative port signal ${alert.signal}`}
              </span>
            )}
            {alert.externalUrl && (
              <a
                href={alert.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
              >
                <span>{bn ? 'মূল বুলেটিন' : 'Agency bulletin'}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
          {bn ? 'কৃষকের করণীয়' : 'Recommended Farmer Actions'}
        </p>
        <ul className="mt-2 space-y-1">
          {actions.map((action) => (
            <li key={action} className="flex gap-2 text-xs leading-relaxed text-slate-700">
              <span className="font-bold text-emerald-700">•</span>
              <span>{action}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
