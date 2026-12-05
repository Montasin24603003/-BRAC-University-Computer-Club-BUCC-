import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RIVER_STATIONS } from '../data/rivers';
import {
  DisasterAlert,
  fetchLocationOutlooks,
  generateAlerts,
  SEVERITY_COLORS,
  Severity,
} from '../services/disasterApi';
import { fetchRiverReadings } from '../services/riverApi';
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
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'All' | Severity>('All');

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const [outlooks, riverReadings] = await Promise.all([
        fetchLocationOutlooks(),
        fetchRiverReadings(RIVER_STATIONS),
      ]);
      setAlerts(generateAlerts(outlooks, riverReadings));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not refresh hazard outlooks.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const shown = useMemo(
    () => (filter === 'All' ? alerts : alerts.filter((a) => a.severity === filter)),
    [alerts, filter]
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

  return (
    <>
      <PageHeader
        crumb={t('Disaster Alerts', 'দুর্যোগ সতর্কতা')}
        eyebrow={t('7-Day Farm Preparedness', '৭ দিনের আগাম সতর্কতা ও প্রস্তুতি')}
        title={t('Weather & River Hazard Outlook', 'আবহাওয়া ও নদীজনিত দুর্যোগ সতর্কতা')}
        subtitle={t(
          'Automated 7-day screening for heavy rainfall, haor flash floods, storm gusts, heat waves, and cold spells across Bangladesh — paired with immediate crop actions.',
          'বাংলাদেশের বিভিন্ন জেলায় অতিবৃষ্টি, হাওরের আকস্মিক বন্যা, ঝোড়ো হাওয়া, দাবদাহ ও শৈত্যপ্রবাহের ৭ দিনের পূর্বাভাস এবং কৃষকের করণীয়।'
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
          <span>{loading ? t('Checking forecasts…', 'যাচাই করা হচ্ছে…') : t('Refresh outlook', 'পুনরায় যাচাই করুন')}</span>
        </button>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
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
            <p className="font-bold">{t('Live outlook could not be refreshed', 'লাইভ পূর্বাভাস হালনাগাদ করা যায়নি')}</p>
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
            {t('Scanning 7-day weather & river forecasts…', 'আবহাওয়া ও নদীর পূর্বাভাস বিশ্লেষণ করা হচ্ছে…')}
          </div>
        ) : !shown.length ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center">
            <ShieldCheck className="mx-auto h-9 w-9 text-emerald-700" />
            <h2 className="mt-3 text-base font-extrabold text-[#142b1e]">
              {t('No Severe Hazard Signals Right Now', 'বর্তমানে বড় কোনো দুর্যোগ সংকেত নেই')}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {t(
                '7-day Open-Meteo weather and river discharge values are currently within normal thresholds.',
                'আগামী ৭ দিনের আবহাওয়া ও নদীর প্রবাহ বর্তমানে স্বাভাবিক সীমার মধ্যে রয়েছে।'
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
            'Indicative forecast screening (Open-Meteo Weather & Flood APIs) — not an official government warning bulletin. Follow Bangladesh Meteorological Department (BMD) & FFWC bulletins. Helplines: 1090 (Disaster Warning), 16123 (Krishi Call Center), 999 (Emergency).',
            'এটি আবহাওয়া ও নদী মডেলের প্রাথমিক পূর্বাভাস মাত্র, সরকারি চূড়ান্ত সতর্কবার্তা নয়। বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD) ও বন্যা পূর্বাভাস কেন্দ্রের নির্দেশনা অনুসরণ করুন। হেল্পলাইন: ১০৯০ (দুর্যোগ), ১৬১২৩ (কৃষি), ৯৯৯ (জরুরি সেবা)।'
          )}
        </p>
      </section>
    </>
  );
}

function AlertCard({ alert, bn }: { alert: DisasterAlert; bn: boolean }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5">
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
            <span className="text-[11px] font-semibold text-slate-500">{alert.hazard}</span>
            <span className="ml-auto text-[11px] font-medium text-slate-500">{alert.dateLabel}</span>
          </div>
          <h2 className="mt-1 text-sm font-extrabold text-[#142b1e]">{alert.headline}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            <strong>{alert.locationName}</strong> · {alert.detail}
          </p>
          {alert.signal && (
            <p className="mt-2 inline-flex rounded-md bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700">
              {bn ? `সম্ভাব্য সংকেত ${alert.signal}` : `Indicative port signal ${alert.signal}`}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
          {bn ? 'কৃষকের করণীয়' : 'Recommended Farmer Actions'}
        </p>
        <ul className="mt-2 space-y-1">
          {alert.farmerActions.map((action) => (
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
