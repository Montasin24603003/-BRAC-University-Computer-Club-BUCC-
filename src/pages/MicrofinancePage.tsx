import { useMemo, useState } from 'react';
import { Calculator, Landmark, ShieldAlert, ExternalLink, Wallet, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useLanguage } from '../context/LanguageContext';

const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-BD')}`;

interface Program {
  name: string;
  bnName: string;
  typeEn: string;
  typeBn: string;
  rateNoteEn: string;
  rateNoteBn: string;
  focusEn: string;
  focusBn: string;
  url: string;
}

const PROGRAMS: Program[] = [
  {
    name: 'Bangladesh Krishi Bank (BKB)',
    bnName: 'বাংলাদেশ কৃষি ব্যাংক (BKB)',
    typeEn: 'Specialized Public Bank',
    typeBn: 'রাষ্ট্রায়ত্ত বিশেষায়িত ব্যাংক',
    rateNoteEn: 'Concessional seasonal crop & spices/dairy refinance rates (verify current Bangladesh Bank circular at branch)',
    rateNoteBn: 'মৌসুমি শস্য ও মসলা/ডেইরি খাতে স্বল্প সুদের সরকারি পুনঃঅর্থায়ন সুবিধা (শাখায় যাচাই করুন)',
    focusEn: 'Crop cultivation, irrigation equipment, livestock, and fisheries',
    focusBn: 'শস্য চাষ, সেচ যন্ত্র, গবাদিপশু ও মৎস্য চাষ',
    url: 'https://www.krishibank.org.bd/',
  },
  {
    name: 'Rajshahi Krishi Unnayan Bank (RAKUB)',
    bnName: 'রাজশাহী কৃষি উন্নয়ন ব্যাংক (RAKUB)',
    typeEn: 'Regional Agricultural Bank',
    typeBn: 'আঞ্চলিক কৃষি ব্যাংক',
    rateNoteEn: 'Agricultural credit for Rajshahi & Rangpur divisions under Bangladesh Bank guidelines',
    rateNoteBn: 'রাজশাহী ও রংপুর বিভাগের কৃষকদের জন্য বাংলাদেশ ব্যাংকের নীতিমালা অনুযায়ী কৃষি ঋণ',
    focusEn: 'Barind irrigation, potato, mango, maize, and cattle fattening',
    focusBn: 'বরেন্দ্র সেচ, আলু, আম, ভুট্টা ও গবাদিপশু পালন',
    url: 'https://www.rakub.org.bd/',
  },
  {
    name: 'PKSF Partner MFIs / BRAC / Grameen / ASA',
    bnName: 'পিকেএসএফ সহযোগী সংস্থা / ব্র্যাক / গ্রামীণ / আশা',
    typeEn: 'Microfinance Institutions (MRA Regulated)',
    typeBn: 'ক্ষুদ্রঋণ প্রতিষ্ঠান (MRA নিবন্ধিত)',
    rateNoteEn: 'MRA-capped microcredit rates (commonly up to 24% declining balance; confirm exact service charge & insurance)',
    rateNoteBn: 'এমআরএ নির্ধারিত সীমার মধ্যে ক্ষুদ্রঋণ (সাধারণত ক্রমহ্রাসমান হারে সর্বোচ্চ ২৪% পর্যন্ত; প্রকৃত চার্জ শাখায় জেনে নিন)',
    focusEn: 'Smallholder seasonal working capital, vegetable farming, poultry, and dairy',
    focusBn: 'ক্ষুদ্র কৃষকদের চলতি পুঁজি, সবজি চাষ, পোল্ট্রি ও ডেইরি',
    url: 'https://www.pksf.org.bd/',
  },
];

const PRESETS = [
  { id: 'subsidized', labelEn: '4% Subsidized (Illustrative)', labelBn: '৪% ভর্তুকিযুক্ত (উদাহরণ)', annualRate: 4, feePct: 0.5, method: 'declining' as const },
  { id: 'bank', labelEn: '9% Agri Bank (Illustrative)', labelBn: '৯% কৃষি ব্যাংক (উদাহরণ)', annualRate: 9, feePct: 1.0, method: 'declining' as const },
  { id: 'mfi', labelEn: '24% Declining MFI (MRA Cap Example)', labelBn: '২৪% ক্রমহ্রাসমান ক্ষুদ্রঋণ (উদাহরণ)', annualRate: 24, feePct: 1.5, method: 'declining' as const },
];

export function MicrofinancePage() {
  const { t, bn } = useLanguage();
  const [seedCost, setSeedCost] = useState(8000);
  const [fertilizerCost, setFertilizerCost] = useState(12000);
  const [laborIrrigation, setLaborIrrigation] = useState(15000);
  const [ownSavings, setOwnSavings] = useState(10000);

  const [presetId, setPresetId] = useState('bank');
  const [months, setMonths] = useState(6);

  const totalBudget = Math.max(0, seedCost) + Math.max(0, fertilizerCost) + Math.max(0, laborIrrigation);
  const loanNeeded = Math.max(0, totalBudget - Math.max(0, ownSavings));

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1];

  const repayment = useMemo(() => {
    if (loanNeeded <= 0 || months <= 0) {
      return { monthly: 0, totalInterest: 0, fee: 0, totalPayable: 0 };
    }
    const r = preset.annualRate / 100 / 12;
    const monthly = r > 0 ? (loanNeeded * r * (1 + r) ** months) / ((1 + r) ** months - 1) : loanNeeded / months;
    const totalPayments = monthly * months;
    const totalInterest = Math.max(0, totalPayments - loanNeeded);
    const fee = Math.round(loanNeeded * (preset.feePct / 100));
    return {
      monthly: Math.round(monthly),
      totalInterest: Math.round(totalInterest),
      fee,
      totalPayable: Math.round(totalPayments + fee),
    };
  }, [loanNeeded, months, preset]);

  return (
    <>
      <PageHeader
        crumb={t('Microfinance Support', 'ক্ষুদ্রঋণ সহায়তা')}
        eyebrow={t('Seasonal Farm Budgeting', 'মৌসুমি কৃষি বাজেট ও ঋণ তথ্য')}
        title={t('Simple Farm Budget & Financing Guide', 'কৃষি বাজেট ও ক্ষুদ্রঋণ সহায়তা')}
        subtitle={t(
          'Plan your seasonal input budget, see transparent illustrative repayment examples, and find regulated agricultural banks and cooperatives in Bangladesh.',
          'আপনার মৌসুমি চাষের বাজেট তৈরি করুন, স্বচ্ছ উদাহরণসহ কিস্তির হিসাব দেখুন এবং অনুমোদিত কৃষি ব্যাংক ও সংস্থার তথ্য জানুন।'
        )}
        image="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Simple Budget & Repayment Estimator */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-700" />
              <h2 className="text-base font-bold text-[#141A17]">
                {t('1. Seasonal Budget & Illustrative Repayment', '১. মৌসুমি বাজেট ও উদাহরণ কিস্তির হিসাব')}
              </h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                {t('Seeds & Land Prep (৳)', 'বীজ ও জমি তৈরি (৳)')}
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={seedCost}
                  onChange={(e) => setSeedCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="text-xs font-semibold">
                {t('Fertilizer & Soil Inputs (৳)', 'সার ও মাটি পরিচর্যা (৳)')}
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={fertilizerCost}
                  onChange={(e) => setFertilizerCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="text-xs font-semibold">
                {t('Irrigation & Labor (৳)', 'সেচ ও শ্রমিক খরচ (৳)')}
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={laborIrrigation}
                  onChange={(e) => setLaborIrrigation(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="text-xs font-semibold">
                {t('Own Savings Available (৳)', 'নিজস্ব সঞ্চয় (৳)')}
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={ownSavings}
                  onChange={(e) => setOwnSavings(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="text-xs font-semibold">
                {t('Illustrative Rate Preset', 'উদাহরণ সুদের হার')}
                <select
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
                >
                  {PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {bn ? p.labelBn : p.labelEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold">
                {t('Repayment Tenure (Months)', 'পরিশোধের মেয়াদ (মাস)')}
                <select
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
                >
                  {[4, 6, 9, 12].map((m) => (
                    <option key={m} value={m}>
                      {m} {t('months', 'মাস')}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Summary Cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-[#F7F8F5] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">{t('Total Budget', 'মোট বাজেট')}</p>
                <p className="mt-1 text-base font-extrabold text-[#141A17]">{taka(totalBudget)}</p>
              </div>
              <div className="rounded-lg bg-[#F7F8F5] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">{t('Credit Gap', 'প্রয়োজনীয় ঋণ')}</p>
                <p className="mt-1 text-base font-extrabold text-emerald-700">{taka(loanNeeded)}</p>
              </div>
              <div className="rounded-lg bg-[#F7F8F5] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">{t('Est. Monthly', 'মাসিক কিস্তি')}</p>
                <p className="mt-1 text-base font-extrabold text-[#141A17]">{taka(repayment.monthly)}</p>
              </div>
              <div className="rounded-lg bg-[#F7F8F5] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">{t('Total Payable', 'মোট পরিশোধ')}</p>
                <p className="mt-1 text-base font-extrabold text-[#141A17]">{taka(repayment.totalPayable)}</p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
              <p>
                {t(
                  `Assumptions: Declining-balance monthly installments at ${preset.annualRate}% annual rate + ${preset.feePct}% illustrative processing fee (${taka(repayment.fee)}), interest ${taka(repayment.totalInterest)}. Actual schedules (weekly/seasonal grace period), fees, and insurance vary by provider.`,
                  `অনুমান: বার্ষিক ${preset.annualRate}% ক্রমহ্রাসমান হারে মাসিক কিস্তি + ${preset.feePct}% প্রসেসিং ফি (${taka(repayment.fee)}) এবং মোট সুদ ${taka(repayment.totalInterest)}। প্রকৃত শর্ত ও কিস্তি প্রতিষ্ঠানভেদে ভিন্ন হতে পারে।`
                )}
              </p>
            </div>
          </div>

          {/* Regulated Providers Directory */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-emerald-700" />
                <h2 className="text-base font-bold text-[#141A17]">
                  {t('2. Agricultural Financing Institutions', '২. অনুমোদিত কৃষি ঋণ প্রতিষ্ঠান')}
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {PROGRAMS.map((prog) => (
                  <div key={prog.name} className="rounded-lg border border-slate-200 bg-[#F7F8F5] p-3.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#141A17]">{bn ? prog.bnName : prog.name}</p>
                        <p className="text-[10px] font-semibold text-emerald-700">
                          {bn ? prog.typeBn : prog.typeEn}
                        </p>
                      </div>
                      <a
                        href={prog.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:border-emerald-600"
                      >
                        <span>{t('Website', 'ওয়েবসাইট')}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-2 text-slate-600">{bn ? prog.focusBn : prog.focusEn}</p>
                    <p className="mt-1.5 text-[11px] text-slate-500">{bn ? prog.rateNoteBn : prog.rateNoteEn}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#123b27] p-5 text-white text-xs">
              <p className="flex items-center gap-2 font-bold text-lime-300">
                <Wallet className="h-4 w-4" />
                {t('Checklist Before Visiting a Branch', 'ব্যাংক বা সংস্থায় যাওয়ার আগে প্রস্তুতি')}
              </p>
              <ul className="mt-2.5 list-disc space-y-1 pl-4 text-emerald-50/85">
                <li>{t('Bring your National ID (NID) and Krishi Card / land cultivation proof if applicable.', 'জাতীয় পরিচয়পত্র (NID) ও কৃষি কার্ড/জমির কাগজ সাথে রাখুন।')}</li>
                <li>{t('Ask for the written Effective Interest Rate, grace period, and any insurance fee.', 'লিখিত সুদের হার, গ্রেস পিরিয়ড ও বিমা ফি সম্পর্কে জেনে নিন।')}</li>
              </ul>
              <Link
                to="/simulator"
                className="mt-3 inline-block rounded-md bg-[#F4C430] px-3 py-1.5 text-[11px] font-bold text-[#141A17]"
              >
                {t('Estimate Fertilizer Cost First', 'আগে সারের খরচ হিসাব করুন')}
              </Link>
            </div>
          </div>
        </div>

        {/* Clear Non-Approval & Privacy Guardrail */}
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              {t('Important Notice — Information & Budget Tool Only', 'গুরুত্বপূর্ণ বিজ্ঞপ্তি — এটি শুধুমাত্র বাজেট ও তথ্য সহায়িকা')}
            </p>
            <p className="mt-1">
              {t(
                'KrishiAI / KrishokBondhu AI does not issue loans, approve credit, collect personal financial documents, or submit loan applications on your behalf. Only the respective bank or MRA-regulated microfinance provider determines eligibility, interest rates, and final terms.',
                'কৃষক বন্ধু AI কোনো ঋণ প্রদান বা অনুমোদন করে না এবং আপনার ব্যক্তিগত তথ্য বা আবেদন জমা নেয় না। ঋণের যোগ্যতা, সুদের হার ও চূড়ান্ত শর্তাবলী কেবল সংশ্লিষ্ট ব্যাংক বা সংস্থা নির্ধারণ করে।'
              )}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
