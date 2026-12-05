import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Calculator, Leaf, MapPin, CalendarClock, ShieldAlert, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Crop3DViewer, Crop3DId } from '../components/Crop3DViewer';
import { BANGLADESH_REGIONS } from '../data/bangladeshRegions';
import { DEFAULT_PRICES, FERTILIZER_PRODUCTS, LandUnit, PhosphorusSource, SIM_CROPS } from '../data/fertilizer';
import { runSimulation, SimInputs } from '../services/simulator';
import { fetchSoilTelemetry, SoilTelemetry } from '../services/soilApi';
import { useLanguage } from '../context/LanguageContext';

const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-BD')}`;
const inputClass = 'mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600';

const GROWTH_STAGES = [
  { id: 'full', en: 'Full Season Plan', bn: 'সম্পূর্ণ মৌসুমের পরিকল্পনা' },
  { id: 'basal', en: 'Basal / Land Preparation', bn: 'জমি তৈরি / মূল সার' },
  { id: 'veg', en: 'Vegetative / Top-Dress', bn: 'বাড়ন্ত ধাপ / উপরি প্রয়োগ' },
  { id: 'flower', en: 'Panicle / Flowering Stage', bn: 'থোড় / ফুল আসার ধাপ' },
];

function mapCropTo3D(cropId: string): Crop3DId {
  if (cropId === 'jute') return 'jute';
  if (cropId === 'maize') return 'maize';
  if (cropId === 'tomato' || cropId === 'potato') return 'vegetable';
  return 'rice';
}

export function SimulatorPage() {
  const { t, bn } = useLanguage();
  const [regionId, setRegionId] = useState(BANGLADESH_REGIONS[0].id);
  const [cropId, setCropId] = useState(SIM_CROPS[0].id);
  const [growthStage, setGrowthStage] = useState('full');
  const [area, setArea] = useState(50);
  const [unit, setUnit] = useState<LandUnit>('decimal');
  const [fertility, setFertility] = useState<SimInputs['fertility']>('Medium');
  const [irrigation, setIrrigation] = useState<SimInputs['irrigation']>('Full');
  const [variety, setVariety] = useState<SimInputs['variety']>('HYV');
  const [timing, setTiming] = useState<SimInputs['timing']>('Optimal');
  const [pSource, setPSource] = useState<PhosphorusSource>('TSP');
  const [dosePct, setDosePct] = useState(100);
  const [cowdung, setCowdung] = useState(0);
  const [vermicompost, setVermicompost] = useState(0);
  const [ipm, setIpm] = useState(true);

  const [soil, setSoil] = useState<SoilTelemetry | null>(null);
  const [loadingSoil, setLoadingSoil] = useState(false);

  const region = BANGLADESH_REGIONS.find((r) => r.id === regionId) ?? BANGLADESH_REGIONS[0];
  const crop = SIM_CROPS.find((c) => c.id === cropId) ?? SIM_CROPS[0];

  useEffect(() => {
    let active = true;
    setLoadingSoil(true);
    fetchSoilTelemetry(region.lat, region.lng, region)
      .then((res) => {
        if (!active) return;
        setSoil(res);
      })
      .finally(() => {
        if (active) setLoadingSoil(false);
      });
    return () => {
      active = false;
    };
  }, [region]);

  const riskFactor = region.climateRisk === 'Moderate' ? 1 : 0.94;

  const inputs: SimInputs = {
    crop,
    area: Math.max(0, area),
    unit,
    fertility,
    irrigation,
    variety,
    timing,
    pSource,
    cowdungTPerHa: cowdung,
    vermicompostTPerHa: vermicompost,
    dosePct,
    ipm,
    weatherFactor: 1,
    riskFactor,
    cropPrice: crop.pricePerKg,
    prices: DEFAULT_PRICES,
  };

  const result = useMemo(
    () => runSimulation(inputs),
    [crop, area, unit, fertility, irrigation, variety, timing, pSource, dosePct, cowdung, vermicompost, ipm, riskFactor]
  );

  return (
    <>
      <PageHeader
        crumb={t('Fertilizer & Crop Planner', 'সার ও ফসল পরিকল্পনা')}
        eyebrow={t('Plan inputs, nutrients and returns', 'সারের হিসাব, ফলন ও লাভ')}
        title={t('Fertilizer Planner & Yield Simulator', 'সারের হিসাব ও ফলন সিমুলেটর')}
        subtitle={t(
          'Estimate Urea, TSP/DAP, MoP and Gypsum needs by crop, plot size, Bangladesh district and growth stage — with transparent assumptions.',
          'ফসল, জমির পরিমাণ, জেলা ও বৃদ্ধির ধাপ অনুযায়ী ইউরিয়া, টিএসপি/ডিএপি, এমওপি ও জিপসাম সারের আনুমানিক হিসাব করুন।'
        )}
        image="https://images.unsplash.com/photo-1499529112087-3cb3b73ceafb?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {/* Location + Soil API Strip */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-[#F7F8F5] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <MapPin className="h-4 w-4 text-emerald-700" />
            <label className="text-xs font-bold text-[#141A17]">
              {t('District / AEZ:', 'জেলা / অঞ্চল:')}
              <select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="ml-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-emerald-600"
              >
                {BANGLADESH_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {bn ? `${r.bnName} (${r.division})` : `${r.name} — ${r.division}`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {loadingSoil ? (
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                {t('Loading SoilGrids profile…', 'মাটির তথ্য লোড হচ্ছে…')}
              </span>
            ) : soil ? (
              <>
                <span className="rounded bg-white px-2.5 py-1 font-semibold text-[#141A17] border border-slate-200">
                  pH {soil.ph} · {soil.textureClass}
                </span>
                <span className="rounded bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 border border-emerald-200">
                  {t('Soil Fertility Hint:', 'মাটির উর্বরতা:')} {soil.fertilityHint}
                </span>
                <button
                  type="button"
                  onClick={() => setFertility(soil.fertilityHint)}
                  className="rounded bg-[#F4C430] px-2.5 py-1 text-[11px] font-bold text-[#141A17] hover:bg-[#ffd24d]"
                >
                  {t('Apply Hint', 'প্রয়োগ করুন')}
                </button>
                <span className="text-[10px] text-slate-400">
                  {soil.source} · {soil.updatedAt}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Inputs Column */}
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <Calculator className="h-4 w-4 text-emerald-700" />
                <h2 className="font-bold text-[#141A17]">
                  {t('Plot & Crop Assumptions', 'জমি ও ফসলের তথ্য')}
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold">
                  {t('Crop', 'ফসল')}
                  <select className={inputClass} value={cropId} onChange={(e) => setCropId(e.target.value)}>
                    {SIM_CROPS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.season}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Growth Stage Focus', 'বৃদ্ধির ধাপ')}
                  <select className={inputClass} value={growthStage} onChange={(e) => setGrowthStage(e.target.value)}>
                    {GROWTH_STAGES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {bn ? st.bn : st.en}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Plot size', 'জমির পরিমাণ')}
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      type="number"
                      min="0"
                      step="0.1"
                      value={area}
                      onChange={(e) => setArea(Number(e.target.value))}
                    />
                    <select className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value as LandUnit)}>
                      <option value="decimal">{t('decimal (শতাংশ)', 'শতাংশ')}</option>
                      <option value="bigha">{t('bigha (বিঘা)', 'বিঘা')}</option>
                      <option value="acre">{t('acre (একর)', 'একর')}</option>
                      <option value="hectare">{t('hectare (হেক্টর)', 'হেক্টর')}</option>
                    </select>
                  </div>
                </label>

                <label className="text-xs font-semibold">
                  {t('Soil fertility', 'মাটির উর্বরতা')}
                  <select
                    className={inputClass}
                    value={fertility}
                    onChange={(e) => setFertility(e.target.value as SimInputs['fertility'])}
                  >
                    {['Low', 'Medium', 'Optimum', 'High'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Irrigation', 'সেচ ব্যবস্থা')}
                  <select
                    className={inputClass}
                    value={irrigation}
                    onChange={(e) => setIrrigation(e.target.value as SimInputs['irrigation'])}
                  >
                    {['Full', 'Partial', 'Rain-fed'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Variety', 'জাত')}
                  <select
                    className={inputClass}
                    value={variety}
                    onChange={(e) => setVariety(e.target.value as SimInputs['variety'])}
                  >
                    {['Local', 'HYV', 'Hybrid'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Sowing time', 'বপনের সময়')}
                  <select
                    className={inputClass}
                    value={timing}
                    onChange={(e) => setTiming(e.target.value as SimInputs['timing'])}
                  >
                    {['Early', 'Optimal', 'Late'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Phosphorus source', 'ফসফরাসের উৎস')}
                  <select
                    className={inputClass}
                    value={pSource}
                    onChange={(e) => setPSource(e.target.value as PhosphorusSource)}
                  >
                    <option value="TSP">TSP (20% P)</option>
                    <option value="DAP">DAP (18% N + 20% P)</option>
                  </select>
                </label>

                <label className="text-xs font-semibold">
                  {t('Cow dung (t/ha)', 'গোবর সার (টন/হেক্টর)')}
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    max="30"
                    step="0.5"
                    value={cowdung}
                    onChange={(e) => setCowdung(Number(e.target.value))}
                  />
                </label>

                <label className="text-xs font-semibold">
                  {t('Vermicompost (t/ha)', 'কেঁচো সার (টন/হেক্টর)')}
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    max="10"
                    step="0.25"
                    value={vermicompost}
                    onChange={(e) => setVermicompost(Number(e.target.value))}
                  />
                </label>
              </div>

              <label className="mt-4 block text-xs font-semibold">
                {t('Planned fertilizer dose:', 'পরিকল্পিত সারের মাত্রা:')}{' '}
                <span className="font-normal text-slate-500">{dosePct}%</span>
                <input
                  className="mt-2 w-full accent-emerald-700"
                  type="range"
                  min="0"
                  max="150"
                  step="5"
                  value={dosePct}
                  onChange={(e) => setDosePct(Number(e.target.value))}
                />
              </label>

              <label className="mt-4 flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={ipm}
                  onChange={(e) => setIpm(e.target.checked)}
                  className="accent-emerald-700"
                />
                {t('Integrated pest management (IPM) planned', 'সমন্বিত বালাই ব্যবস্থাপনা (IPM) অনুসরণ')}
              </label>
            </div>

            {/* 3D Crop Model synced with selected crop */}
            <Crop3DViewer defaultCrop={mapCropTo3D(cropId)} />
          </div>

          {/* Results Column */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [t('Plot Area', 'জমির পরিমাণ'), `${result.hectares} ha`],
                [t('Est. Yield', 'সম্ভাব্য ফলন'), `${result.totalYieldMaund.toLocaleString('en-BD')} maund`],
                [t('Est. Total Cost', 'আনুমানিক খরচ'), taka(result.totalCost)],
                [t('Est. Net Margin', 'সম্ভাব্য লাভ'), taka(result.profit)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                  <p
                    className={`mt-1 text-lg font-extrabold ${
                      label.includes('Margin') || label.includes('লাভ')
                        ? result.profit >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                        : 'text-[#141A17]'
                    }`}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Fertilizer Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-[#141A17]">
                  {t('Estimated Fertilizer Breakdown', 'সারের আনুমানিক হিসাব')}
                </h3>
                <span className="ml-auto text-[10px] text-slate-500">
                  {t('Units: kg & 50 kg bags', 'একক: কেজি ও ৫০ কেজি বস্তা')}
                </span>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="py-2">{t('Product', 'সার')}</th>
                      <th className="py-2">kg/ha</th>
                      <th className="py-2">{t('Total kg', 'মোট কেজি')}</th>
                      <th className="py-2">{t('50 kg Bags', 'বস্তা')}</th>
                      <th className="py-2 text-right">{t('Est. Cost', 'খরচ')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.products.map((p) => (
                      <tr key={p.key} className="border-b border-slate-100">
                        <td className="py-2 font-semibold">
                          {FERTILIZER_PRODUCTS[p.key].label}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            ({FERTILIZER_PRODUCTS[p.key].nutrient})
                          </span>
                        </td>
                        <td className="py-2">{p.kgPerHa}</td>
                        <td className="py-2 font-semibold">{p.kgTotal}</td>
                        <td className="py-2">{p.bags}</td>
                        <td className="py-2 text-right">{taka(p.cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!result.products.length && (
                  <p className="py-5 text-center text-xs text-slate-500">
                    {t('No mineral fertilizer dose at current settings.', 'বর্তমান সেটিংসে কোনো রাসায়নিক সার নির্ধারিত নেই।')}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-xs">
                <span>
                  {t('Fertilizer cost:', 'সারের খরচ:')} <b>{taka(result.fertilizerCost)}</b>
                </span>
                <span className="text-slate-500">
                  {t('Other cultivation cost:', 'অন্যান্য চাষাবাদ খরচ:')} <b>{taka(result.otherCost)}</b>
                </span>
              </div>
            </div>

            {/* Stage-by-Stage Split Application Schedule */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-emerald-700" />
                  <h3 className="text-sm font-bold text-[#141A17]">
                    {t('Split Application Schedule', 'ধাপে ধাপে সার প্রয়োগ সূচি')} — {crop.name}
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500">{crop.durationDays} days</span>
              </div>
              <div className="mt-3 space-y-2">
                {crop.schedule.map((item, idx) => {
                  const highlight =
                    (growthStage === 'basal' && idx === 0) ||
                    (growthStage === 'veg' && idx === 1) ||
                    (growthStage === 'flower' && idx >= 2);
                  return (
                    <div
                      key={item.stage}
                      className={`flex items-start justify-between gap-3 rounded-lg border p-3 text-xs ${
                        highlight ? 'border-[#F4C430] bg-[#F4C430]/10' : 'border-slate-100 bg-[#F7F8F5]'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-[#141A17]">{item.stage}</p>
                        <p className="mt-0.5 text-slate-600">{item.task}</p>
                      </div>
                      <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-slate-200">
                        {item.dayRange}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Yield Response Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-[#141A17]">
                  {t('Yield response to fertilizer dose', 'সারের মাত্রা অনুযায়ী ফলনের ধারা')}
                </h3>
                <span className="ml-auto text-[10px] text-slate-500">tonnes / ha</span>
              </div>
              <div className="mt-4 flex h-32 items-end gap-1">
                {result.responseCurve.map((p) => (
                  <div
                    key={p.dose}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                    title={`${p.dose}% dose: ${p.yield} t/ha`}
                  >
                    <div
                      className={`w-full max-w-6 rounded-t ${
                        p.dose === dosePct ? 'bg-amber-400' : 'bg-emerald-600'
                      }`}
                      style={{
                        height: `${Math.max(
                          3,
                          (p.yield / Math.max(...result.responseCurve.map((x) => x.yield), 1)) * 100
                        )}%`,
                      }}
                    />
                    <span className="text-[8px] text-slate-400">{p.dose}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
                <span>
                  {t('Est. Revenue:', 'সম্ভাব্য আয়:')} <b>{taka(result.revenue)}</b>
                </span>
                <span>
                  {t('Benefit / Cost Ratio:', 'লাভ-খরচ অনুপাত (BCR):')} <b>{result.bcr.toFixed(2)}</b>
                </span>
              </div>
            </div>

            {/* Link to Microfinance budget */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
              <div>
                <p className="font-bold text-[#142b1e]">
                  {t('Need input financing for this season?', 'এই মৌসুমের চাষে পুঁজির প্রয়োজন?')}
                </p>
                <p className="text-slate-600">
                  {t(
                    'Compare bank & cooperative agricultural loans using this estimated cost.',
                    'আপনার খরচের হিসাব দিয়ে কৃষি ব্যাংক ও এনজিও ঋণের তথ্য দেখুন।'
                  )}
                </p>
              </div>
              <Link
                to="/microfinance"
                className="rounded-md bg-[#173e2a] px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {t('Microfinance Support', 'ক্ষুদ্রঋণ সহায়তা')}
              </Link>
            </div>
          </div>
        </div>

        {/* Transparent Assumptions & Extension Disclaimer */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">
                {t('Planning Estimate Only — Confirm with Local Extension Services', 'কেবলমাত্র আনুমানিক হিসাব — স্থানীয় কৃষি অফিসের পরামর্শ নিন')}
              </p>
              <p className="mt-1">
                {t(
                  `Assumptions: ${crop.name} base yield ${crop.baseYield} t/ha, crop price ৳${crop.pricePerKg}/kg, Urea ৳${DEFAULT_PRICES.Urea}/kg, TSP ৳${DEFAULT_PRICES.TSP}/kg, DAP ৳${DEFAULT_PRICES.DAP}/kg, MoP ৳${DEFAULT_PRICES.MoP}/kg. These are illustrative planning estimates, not official prescription rates. Always verify with a soil test (SRDI) and your local Upazila Agriculture Officer (DAE / Krishi Call Center 16123) before purchasing or applying fertilizer.`,
                  `অনুমান: ${crop.name} গড় ফলন ${crop.baseYield} টন/হেক্টর, দাম ৳${crop.pricePerKg}/কেজি। এগুলো সাধারণ অনুমান, সরকারি চূড়ান্ত সুপারিশ নয়। সার কেনা ও প্রয়োগের আগে মৃত্তিকা পরীক্ষা (SRDI) এবং উপজেলা কৃষি অফিস বা কৃষি কল সেন্টার (১৬১২৩)-এ যোগাযোগ করুন।`
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
