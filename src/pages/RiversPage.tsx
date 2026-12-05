import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Activity, RefreshCw, Waves } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RIVERS, RIVER_STATIONS, WATERWAYS } from '../data/rivers';
import { fetchRiverReadings, STATUS_COLORS, StationReading } from '../services/riverApi';
import { createBangladeshMap, createTileLayer } from '../lib/mapUtils';
import { useLanguage } from '../context/LanguageContext';

const fmt = (n: number) => new Intl.NumberFormat('en-BD').format(n);

const STATUS_BN: Record<string, string> = {
  Normal: 'স্বাভাবিক',
  Rising: 'বাড়ছে',
  Warning: 'সতর্কতা',
  Danger: 'বিপদসীমা',
};

export function RiversPage() {
  const { bn, t } = useLanguage();
  const mapEl = useRef<HTMLDivElement>(null);
  const [readings, setReadings] = useState<Record<string, StationReading>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('');

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchRiverReadings(RIVER_STATIONS);
      setReadings(res);
      if (!selected && RIVER_STATIONS[0]) setSelected(RIVER_STATIONS[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load river readings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!mapEl.current) return;
    const map = createBangladeshMap(mapEl.current);
    createTileLayer('street').addTo(map);
    const riverLines = RIVERS.map((river) =>
      L.polyline(river.path, { color: river.color, weight: 3, opacity: 0.8 })
        .bindTooltip(bn ? `${river.bnName} (${river.name})` : river.name)
        .addTo(map)
    );
    WATERWAYS.forEach((route) =>
      L.polyline(route.path, { color: '#d99b00', weight: 2, dashArray: '5 6', opacity: 0.8 })
        .bindTooltip(`${route.name} · ${route.type}`)
        .addTo(map)
    );
    RIVER_STATIONS.forEach((station) => {
      const reading = readings[station.id];
      const color = reading ? STATUS_COLORS[reading.status] : '#64748b';
      const marker = L.circleMarker([station.lat, station.lng], {
        radius: selected === station.id ? 9 : 6,
        color: '#fff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      }).addTo(map);
      marker.bindPopup(
        `<strong>${station.name}</strong><br/>${station.riverName}<br/>${
          reading ? `${reading.current.toLocaleString()} m³/s · ${reading.status}` : 'Reading unavailable'
        }`
      );
      marker.on('click', () => setSelected(station.id));
    });
    return () => {
      map.stop();
      map.off();
      map.remove();
      void riverLines;
    };
  }, [readings, selected, bn]);

  const selectedReading = readings[selected];

  return (
    <>
      <PageHeader
        crumb={t('River Watch', 'নদী পর্যবেক্ষণ')}
        eyebrow={t('Water & Transport Intelligence', 'নদী প্রবাহ ও নৌপথ তথ্য')}
        title={t('Rivers That Sustain Bangladesh', 'বাংলাদেশের প্রধান নদী ও প্রবাহ চিত্র')}
        subtitle={t(
          'Explore 11 major river systems, 18 live discharge stations (Open-Meteo Flood API), and inland cargo/launch waterways.',
          '১১টি প্রধান নদী, ১৮টি পর্যবেক্ষণ স্টেশনের প্রবাহ (Open-Meteo Flood API) এবং অভ্যন্তরীণ নৌপথের চিত্র দেখুন।'
        )}
        image="https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#142b1e]">
              {t('River Network & Gauge Stations', 'নদী নেটওয়ার্ক ও স্টেশনসমূহ')}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {t(
                'Modelled river discharge (m³/s) · Past 7 days & 14-day forecast · Source: Open-Meteo GloFAS',
                'মডেলকৃত নদীর পানি প্রবাহ (ঘনমিটার/সেকেন্ড) · বিগত ৭ দিন ও আগামী ১৪ দিনের পূর্বাভাস'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? t('Syncing…', 'লোড হচ্ছে…') : t('Sync readings', 'হালনাগাদ করুন')}</span>
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            {error} {t('River map lines remain available offline.', 'মানচিত্রের নদী রেখাগুলো দেখা যাচ্ছে।')}
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <div ref={mapEl} className="h-[450px] overflow-hidden rounded-2xl border border-slate-200 shadow-2xs" />

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                [t('Major Rivers', 'প্রধান নদী'), String(RIVERS.length)],
                [t('Gauge Stations', 'পর্যবেক্ষণ স্টেশন'), String(RIVER_STATIONS.length)],
                [t('Waterways', 'নৌপথ রুট'), String(WATERWAYS.length)],
                [
                  t('Elevated Flow', 'বর্ধিত প্রবাহ'),
                  String(Object.values(readings).filter((r) => r.status !== 'Normal').length),
                ],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-1 text-lg font-extrabold text-[#142b1e]">{value}</p>
                </div>
              ))}
            </div>

            <div className="max-h-[330px] overflow-auto rounded-2xl border border-slate-200 bg-white">
              {RIVER_STATIONS.map((st) => {
                const r = readings[st.id];
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelected(st.id)}
                    className={`flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2.5 text-left last:border-0 hover:bg-slate-50 ${
                      selected === st.id ? 'bg-emerald-50/70' : ''
                    }`}
                  >
                    <span>
                      <span className="block text-xs font-bold text-[#142b1e]">{st.name}</span>
                      <span className="text-[11px] text-slate-500">{st.riverName}</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-xs font-extrabold text-[#142b1e]">
                        {r ? fmt(r.current) : '—'} <small className="font-normal">m³/s</small>
                      </span>
                      <span
                        className="text-[10px] font-bold"
                        style={{ color: r ? STATUS_COLORS[r.status] : '#64748b' }}
                      >
                        {r ? (bn ? STATUS_BN[r.status] ?? r.status : r.status) : loading ? '...' : 'N/A'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {selectedReading && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-700" />
              <h3 className="text-sm font-bold text-[#142b1e]">
                {t('Selected Station Hydrograph', 'নির্বাচিত স্টেশনের প্রবাহ চিত্র')} —{' '}
                {RIVER_STATIONS.find((s) => s.id === selected)?.name}
              </h3>
              <span className="ml-auto text-xs text-slate-500">
                {t('Forecast peak:', 'পূর্বাভাস সর্বোচ্চ:')} <b>{fmt(selectedReading.forecastPeak)} m³/s</b> (
                {selectedReading.forecastPeakDate})
              </span>
            </div>
            <div className="mt-3 flex h-24 items-end gap-1">
              {selectedReading.series.map((p) => (
                <div
                  key={p.date}
                  title={`${p.label}: ${fmt(p.discharge)} m³/s`}
                  className={`min-w-1 flex-1 rounded-t ${p.isForecast ? 'bg-amber-400' : 'bg-emerald-600'}`}
                  style={{
                    height: `${Math.max(
                      4,
                      (p.discharge / Math.max(1, ...selectedReading.series.map((x) => x.discharge))) * 100
                    )}%`,
                  }}
                />
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              {t('Green: past 7 days · Amber: 14-day model forecast', 'সবুজ: গত ৭ দিন · হলুদ: আগামী ১৪ দিনের পূর্বাভাস')}
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {RIVERS.map((river) => (
            <article key={river.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <Waves className="h-4 w-4" style={{ color: river.color }} />
                <h3 className="text-sm font-extrabold text-[#142b1e]">
                  {bn ? `${river.bnName} (${river.name})` : `${river.name} (${river.bnName})`}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{river.agriRole}</p>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                {river.lengthKmInBd} km · {river.system}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
