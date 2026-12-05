import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, BarChart3, CalendarClock, ExternalLink, MapPin, RefreshCw, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { deleteRiceReport, listRiceReports, RiceReport } from '../services/riceReports';
import { useLanguage } from '../context/LanguageContext';

const BRRI_DASHBOARD = 'https://ricesolution.brri.gov.bd/';

function ReportPhotos({ report }: { report: RiceReport }) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const next = report.photos.map((photo) => URL.createObjectURL(photo.blob));
    setUrls(next);
    return () => next.forEach(URL.revokeObjectURL);
  }, [report]);
  return (
    <div className="flex gap-2">
      {urls.slice(0, 3).map((url, i) => (
        <img key={url} src={url} alt={`Report field photo ${i + 1}`} className="h-14 w-14 rounded-lg object-cover" />
      ))}
      {urls.length > 3 && (
        <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
          +{urls.length - 3}
        </span>
      )}
    </div>
  );
}

export function SurveillancePage() {
  const { bn, t } = useLanguage();
  const [reports, setReports] = useState<RiceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      setReports(await listRiceReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read saved reports.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function remove(id: string) {
    try {
      await deleteRiceReport(id);
      setReports((items) => items.filter((x) => x.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not remove this report.');
    }
  }

  const filtered = useMemo(
    () => (selectedDistrict === 'ALL' ? reports : reports.filter((r) => r.district === selectedDistrict)),
    [reports, selectedDistrict]
  );

  const districtCounts = useMemo(() => {
    const result = new Map<string, number>();
    reports.forEach((r) => result.set(r.district, (result.get(r.district) ?? 0) + 1));
    return [...result.entries()].sort((a, b) => b[1] - a[1]);
  }, [reports]);

  const districts = [...new Set(reports.map((r) => r.district))];
  const pending = reports.filter((r) => r.status === 'waiting-for-diagnosis').length;
  const maxCount = Math.max(1, ...districtCounts.map(([, count]) => count));

  return (
    <>
      <PageHeader
        crumb={t('Pest Watch', 'পোকা নজরদারি')}
        eyebrow={t('Rice Field Observations', 'ধানের ক্ষেতের প্রতিবেদন')}
        title={t('Review Saved Reports From Your Fields', 'আপনার সংরক্ষিত মাঠের প্রতিবেদন দেখুন')}
        subtitle={t(
          'View rice symptom reports saved on this device with a district summary. Official national surveillance is available via BRRI.',
          'এই ডিভাইসে সংরক্ষিত ধানের রোগ ও পোকার প্রতিবেদন জেলা অনুযায়ী দেখুন। জাতীয় তথ্যের জন্য ব্রি ড্যাশবোর্ড ব্যবহার করুন।'
        )}
        image="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=85"
      >
        <div className="flex flex-wrap gap-3">
          <Link
            to="/rice-doctor"
            className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-4 py-2.5 text-xs font-extrabold text-[#123b27] hover:bg-lime-200"
          >
            <span>{t('Create a rice report', 'নতুন প্রতিবেদন তৈরি করুন')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={BRRI_DASHBOARD}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/20 hover:bg-white/15"
          >
            <span>{t('Open BRRI dashboard', 'ব্রি ড্যাশবোর্ড খুলুন')}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {[
            { label: t('Reports on this device', 'সংরক্ষিত প্রতিবেদন'), value: reports.length, icon: Activity },
            { label: t('Awaiting diagnosis', 'নির্ণয়ের অপেক্ষায়'), value: pending, icon: CalendarClock },
            { label: t('Districts logged', 'অন্তর্ভুক্ত জেলা'), value: districtCounts.length, icon: MapPin },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-0.5 text-xl font-extrabold text-[#142b1e]">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-700" />
              <h2 className="text-sm font-extrabold text-[#142b1e]">
                {t('Reports by District', 'জেলাভিত্তিক সংক্ষিপ্ত চিত্র')}
              </h2>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {t('Local log · this browser only', 'স্থানীয় লগ · শুধুমাত্র এই ব্রাউজারে')}
            </p>

            {districtCounts.length ? (
              <div className="mt-4 space-y-3">
                {districtCounts.map(([district, count]) => (
                  <div key={district}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{district}</span>
                      <span className="font-bold text-slate-500">{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
                {t(
                  'Your district summary will appear once you save a field report.',
                  'একটি মাঠের প্রতিবেদন সংরক্ষণ করলেই জেলাভিত্তিক সারসংক্ষেপ এখানে দেখা যাবে।'
                )}
              </div>
            )}

            <div className="mt-5 rounded-xl bg-sky-50 p-3 text-[11px] leading-5 text-sky-900">
              {t(
                'Local reports stay private in your browser and are not automatically uploaded to BRRI.',
                'স্থানীয় প্রতিবেদনগুলো আপনার ব্রাউজারেই ব্যক্তিগতভাবে সংরক্ষিত থাকে।'
              )}
            </div>
          </aside>

          <div>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
                  {t('Field Observations', 'মাঠ পর্যবেক্ষণ')}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#142b1e]">
                  {t('Saved Reports', 'সংরক্ষিত প্রতিবেদনসমূহ')}
                </h2>
              </div>

              <div className="flex gap-2">
                <select
                  aria-label={t('Filter reports by district', 'জেলা অনুযায়ী ছাঁকুন')}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="ALL">{t('All districts', 'সব জেলা')}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void refresh()}
                  disabled={loading}
                  aria-label="Refresh reports"
                  className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
                {error}
              </p>
            )}

            {loading ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                {t('Reading saved reports…', 'সংরক্ষিত প্রতিবেদন লোড হচ্ছে…')}
              </p>
            ) : filtered.length ? (
              <div className="space-y-3">
                {filtered.map((report) => (
                  <article key={report.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      <ReportPhotos report={report} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[#142b1e]">
                            {report.district}, {report.division}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              report.status === 'diagnosed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {report.status === 'diagnosed'
                              ? t('Possible match returned', 'সম্ভাব্য ফলাফল পাওয়া গেছে')
                              : t('Awaiting diagnosis', 'নির্ণয়ের অপেক্ষায়')}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {report.cropStage} · {new Date(report.createdAt).toLocaleString()}
                        </p>
                        {report.symptoms && (
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{report.symptoms}</p>
                        )}
                        {report.weather && (
                          <p className="mt-1 text-[11px] text-sky-800">
                            {bn ? 'নিকটস্থ আবহাওয়া:' : 'Weather near hub:'} {report.weather.temperature}°C ·{' '}
                            {report.weather.humidity}% · {report.weather.rainMm} mm
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void remove(report.id)}
                        aria-label="Delete report"
                        className="self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:self-start"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <Activity className="mx-auto h-8 w-8 text-emerald-700" />
                <h3 className="mt-3 text-sm font-extrabold text-[#142b1e]">
                  {t('No reports saved here yet', 'এখনো কোনো প্রতিবেদন সংরক্ষিত নেই')}
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                  {t(
                    'Create a report in Crop Doctor to start your local field log.',
                    'ফসল ডাক্তার পাতায় গিয়ে আপনার প্রথম মাঠের প্রতিবেদন সংরক্ষণ করুন।'
                  )}
                </p>
                <Link
                  to="/rice-doctor"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-4 py-2.5 text-xs font-extrabold text-white"
                >
                  <span>{t('Create a report', 'প্রতিবেদন তৈরি করুন')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
