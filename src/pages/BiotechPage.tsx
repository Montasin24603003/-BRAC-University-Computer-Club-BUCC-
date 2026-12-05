import { useState } from 'react';
import { Dna, ShieldCheck, BookOpen, Sprout, Scale, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useLanguage } from '../context/LanguageContext';

type TabId = 'crops' | 'animals' | 'biosafety';

const CROP_TOPICS = [
  {
    status: 'Established',
    titleEn: 'Conventional & Marker-Assisted Breeding (BRRI / BARI)',
    titleBn: 'প্রচলিত ও মার্কার-সহায়ক প্রজনন (BRRI / BARI)',
    bodyEn:
      'Crossing parent lines and using DNA markers to speed up selection without introducing foreign genes. Used in Bangladesh for submergence-tolerant rice (BRRI dhan51, dhan52) and salt-tolerant rice (BRRI dhan47, dhan67).',
    bodyBn:
      'বাহ্যিক জিন ছাড়াই দ্রুত উন্নত জাত নির্বাচনে ডিএনএ মার্কার ব্যবহার করা হয়। বাংলাদেশে জলমগ্নতা-সহিষ্ণু (BRRI dhan51/52) এবং লবণাক্ততা-সহিষ্ণু (BRRI dhan47/67) ধানে এটি ব্যবহৃত হয়েছে।',
  },
  {
    status: 'Established (Approved)',
    titleEn: 'Insect-Resistant Bt Brinjal (BARI Bt Begun)',
    titleBn: 'পোকা-প্রতিরোধী বিটি বেগুন (BARI)',
    bodyEn:
      'Approved for commercial cultivation in Bangladesh in 2013 after multi-year biosafety review. Carries a Bacillus thuringiensis protein that targets fruit and shoot borer, helping reduce insecticide sprays when managed with refuge rows.',
    bodyBn:
      'বহুবছর জৈব-নিরাপত্তা পরীক্ষার পর ২০১৩ সালে বাংলাদেশে অনুমোদিত। ডগা ও ফল ছিদ্রকারী পোকার বিরুদ্ধে প্রতিরোধ গড়ে তুলে কীটনাশকের ব্যবহার কমাতে সহায়তা করে।',
  },
  {
    status: 'Developing / Under Review',
    titleEn: 'Vitamin-A Enriched Golden Rice & Late-Blight Resistant Potato',
    titleBn: 'গোল্ডেন রাইস ও মড়ক-প্রতিরোধী আলু (গবেষণা ও পর্যালোচনাধীন)',
    bodyEn:
      'Biofortified rice and disease-resistant potato lines remain under regulatory evaluation or research trials in Bangladesh. They are NOT approved for general farm release until national biosafety clearance is granted.',
    bodyBn:
      'ভিটামিন-এ সমৃদ্ধ ধান ও নাবি ধ্বসা প্রতিরোধী আলু এখনো গবেষণা বা অনুমোদন প্রক্রিয়াধীন। জাতীয় জৈব-নিরাপত্তা ছাড়পত্র ছাড়া এগুলো চাষের জন্য অনুমোদিত নয়।',
  },
];

const ANIMAL_TOPICS = [
  {
    status: 'Established',
    titleEn: 'Selective Breeding & Artificial Insemination (Dairy & Beef)',
    titleBn: 'নির্বাচিত প্রজনন ও কৃত্রিম প্রজনন (গবাদিপশু)',
    bodyEn:
      'Improving milk yield and heat tolerance by pairing local breeds (such as Red Chittagong Cattle and Pabna cattle) with vetted sires through Department of Livestock Services (DLS) and BLRI programs.',
    bodyBn:
      'প্রাণিসম্পদ অধিদপ্তর (DLS) ও BLRI-এর মাধ্যমে রেড চিটাগাং বা পাবনা জাতের সাথে উন্নত ষাঁড়ের প্রজনন ঘটিয়ে দুধ উৎপাদন ও তাপ সহনশীলতা বাড়ানো হয়।',
  },
  {
    status: 'Established',
    titleEn: 'Poultry & Aquaculture Strain Improvement',
    titleBn: 'হাঁস-মুরগি ও মৎস্য জাত উন্নয়ন',
    bodyEn:
      'Selective breeding for faster growth, better feed conversion, and disease resilience in Sonali chickens, Black Bengal goats, and carp/tilapia hatcheries.',
    bodyBn:
      'সোনালী মুরগি, ব্ল্যাক বেঙ্গল ছাগল ও কার্প/তেলাপিয়া মাছে রোগ প্রতিরোধ ও দ্রুত বৃদ্ধির জন্য প্রচলিত প্রজনন পদ্ধতি।',
  },
  {
    status: 'Developing / Research',
    titleEn: 'Genomic Selection & Disease-Resilience Research',
    titleBn: 'জিনোমিক নির্বাচন ও রোগ প্রতিরোধ গবেষণা',
    bodyEn:
      'Modern livestock genetics studies DNA markers linked to mastitis resistance or heat adaptation. Animal welfare, genetic diversity of native breeds, and veterinary oversight remain essential priorities.',
    bodyBn:
      'প্রাণীর কল্যাণ, দেশীয় জাতের বৈচিত্র্য রক্ষা ও পশুচিকিৎসকের তত্ত্বাবধান বজায় রেখে রোগ-প্রতিরোধী বৈশিষ্ট্য নিয়ে গবেষণা চলছে।',
  },
];

const REGULATORY_STEPS = [
  {
    step: '01',
    bodyEn: 'Biosafety Rules of Bangladesh (2012) & National Biosafety Framework govern all living modified organisms (LMOs).',
    bodyBn: 'বাংলাদেশ জৈব-নিরাপত্তা বিধিমালা (২০১২) এবং জাতীয় জৈব-নিরাপত্তা কাঠামো অনুযায়ী সকল গবেষণা ও অনুমোদন নিয়ন্ত্রিত হয়।',
  },
  {
    step: '02',
    bodyEn: 'Institutional Biosafety Committees (IBC) review contained research at universities and institutes (BRRI, BARI, BLRI, NIB).',
    bodyBn: 'বিশ্ববিদ্যালয় ও গবেষণা প্রতিষ্ঠানে (BRRI, BARI, BLRI, NIB) প্রাথমিক গবেষণা প্রাতিষ্ঠানিক জৈব-নিরাপত্তা কমিটি যাচাই করে।',
  },
  {
    step: '03',
    bodyEn: 'Biosafety Core Committee (BCC) & National Committee on Biosafety (NCB, Ministry of Environment) evaluate food, feed and environmental safety before any field trial or release.',
    bodyBn: 'মাঠ পরীক্ষা বা অবমুক্তির আগে পরিবেশ মন্ত্রণালয়ের অধীন ন্যাশনাল কমিটি অন বায়োসেফটি (NCB) খাদ্য ও পরিবেশগত নিরাপত্তা মূল্যায়ন করে।',
  },
];

export function BiotechPage() {
  const { t, bn } = useLanguage();
  const [tab, setTab] = useState<TabId>('crops');

  return (
    <>
      <PageHeader
        crumb={t('Biotech Learning', 'জৈবপ্রযুক্তি শিক্ষা')}
        eyebrow={t('Responsible Science Education', 'দায়িত্বশীল বিজ্ঞান শিক্ষা')}
        title={t('Crop & Animal Biotechnology in Bangladesh', 'ফসল ও প্রাণিসম্পদ উন্নয়নে জৈবপ্রযুক্তি')}
        subtitle={t(
          'An accessible, non-operational guide to breeding, genetic improvement, benefits, limits, animal welfare and Bangladesh’s biosafety rules.',
          'ফসল ও প্রাণিসম্পদ প্রজনন, জৈব-নিরাপত্তা, প্রাণীর কল্যাণ এবং বাংলাদেশের অনুমোদন প্রক্রিয়া সম্পর্কে সহজ ও দায়িত্বশীল ধারণা।'
        )}
        image="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Educational Notice */}
        <div className="mb-8 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-950">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
          <div>
            <p className="font-bold">
              {t('Educational Overview Only (Non-Operational)', 'শুধুমাত্র শিক্ষামূলক তথ্য (কোনো ল্যাব নির্দেশনা নয়)')}
            </p>
            <p className="mt-0.5 text-slate-700">
              {t(
                'This page explains concepts at a high level for farmers and students. It does not provide laboratory protocols, modification instructions, or advice for unapproved release.',
                'এই পাতাটি কৃষক ও শিক্ষার্থীদের সাধারণ ধারণার জন্য। এখানে কোনো পরীক্ষাগার পদ্ধতি বা অননুমোদিত জাত ব্যবহারের পরামর্শ দেওয়া হয় না।'
              )}
            </p>
          </div>
        </div>

        {/* Topic Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: 'crops' as TabId, icon: Sprout, en: 'Crop Improvement', bn: 'ফসল উন্নয়ন' },
            { id: 'animals' as TabId, icon: Dna, en: 'Animal Breeding & Welfare', bn: 'প্রাণিসম্পদ ও কল্যাণ' },
            { id: 'biosafety' as TabId, icon: Scale, en: 'Biosafety & BD Approval', bn: 'জৈব-নিরাপত্তা ও অনুমোদন' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  tab === item.id
                    ? 'bg-[#173e2a] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{bn ? item.bn : item.en}</span>
              </button>
            );
          })}
        </div>

        {tab === 'crops' && (
          <div className="space-y-4">
            {CROP_TOPICS.map((item) => (
              <article key={item.titleEn} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#141A17]">{bn ? item.titleBn : item.titleEn}</h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status.startsWith('Established')
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {item.status.startsWith('Established') ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <HelpCircle className="h-3 w-3" />
                    )}
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {bn ? item.bodyBn : item.bodyEn}
                </p>
              </article>
            ))}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed">
                <p className="font-bold text-emerald-900">{t('Potential Benefits', 'সম্ভাব্য উপকারিতা')}</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                  <li>{t('Tolerance to coastal salinity, flash-flood submergence, and drought.', 'লবণাক্ততা, জলমগ্নতা ও খরা সহনশীলতা।')}</li>
                  <li>{t('Targeted pest resistance can reduce broad-spectrum pesticide sprays.', 'নির্দিষ্ট পোকা প্রতিরোধে কীটনাশকের ব্যবহার কমতে পারে।')}</li>
                </ul>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed">
                <p className="font-bold text-amber-900">{t('Limitations & Stewardship', 'সীমাবদ্ধতা ও সতর্কতা')}</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                  <li>{t('Single-trait varieties still require good water, soil, and refuge management.', 'উন্নত জাতেও সঠিক সেচ, সার ও রিফিউজ ব্যবস্থাপনা জরুরি।')}</li>
                  <li>{t('Seed saving rules and local agro-ecological fit vary by variety.', 'জাতভেদে বীজ সংরক্ষণ ও আঞ্চলিক উপযোগিতা ভিন্ন হতে পারে।')}</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'animals' && (
          <div className="space-y-4">
            {ANIMAL_TOPICS.map((item) => (
              <article key={item.titleEn} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#141A17]">{bn ? item.titleBn : item.titleEn}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === 'Established'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {bn ? item.bodyBn : item.bodyEn}
                </p>
              </article>
            ))}

            <div className="rounded-xl border border-slate-200 bg-[#F7F8F5] p-5 text-xs leading-relaxed">
              <p className="flex items-center gap-2 font-bold text-[#141A17]">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                {t('Animal Welfare & Native Breed Conservation', 'প্রাণীর কল্যাণ ও দেশীয় জাত সংরক্ষণ')}
              </p>
              <p className="mt-2 text-slate-600">
                {t(
                  'High-yielding crossbred animals require balanced nutrition, clean housing, vaccination, and shade during heat waves. Preserving adapted native breeds such as Black Bengal goats and Red Chittagong cattle protects long-term genetic resilience.',
                  'উচ্চ উৎপাদনশীল শংকর জাতের জন্য সুষম খাদ্য, পরিচ্ছন্ন বাসস্থান, টিকা ও গরমে ছায়ার ব্যবস্থা অপরিহার্য। পাশাপাশি ব্ল্যাক বেঙ্গল ছাগল ও রেড চিটাগাং গরুসহ দেশীয় জাত সংরক্ষণ করা জরুরি।'
                )}
              </p>
            </div>
          </div>
        )}

        {tab === 'biosafety' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-[#141A17]">
                {t('How Approval & Biosafety Work in Bangladesh', 'বাংলাদেশে জৈব-নিরাপত্তা ও অনুমোদন প্রক্রিয়া')}
              </h2>
              <div className="mt-4 space-y-3">
                {REGULATORY_STEPS.map((s) => (
                  <div key={s.step} className="flex items-start gap-3 rounded-lg bg-[#F7F8F5] p-3.5 text-xs">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4C430] font-extrabold text-[#141A17]">
                      {s.step}
                    </span>
                    <p className="leading-relaxed text-slate-700">{bn ? s.bodyBn : s.bodyEn}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                {t(
                  'Always obtain seeds and breeding stock from registered public institutes (BADC, BRRI, BARI, DLS) or licensed dealers. Never plant or release unapproved experimental materials.',
                  'সবসময় নিবন্ধিত সরকারি প্রতিষ্ঠান (BADC, BRRI, BARI, DLS) বা অনুমোদিত ডিলার থেকে বীজ ও পশু সংগ্রহ করুন। অননুমোদিত পরীক্ষামূলক জাত ব্যবহার করবেন না।'
                )}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/crop-care"
            className="rounded-full bg-[#173e2a] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            {t('Browse Crop Care Guide', 'ফসল পরিচর্যা গাইড')}
          </Link>
          <Link
            to="/simulator"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#141A17] hover:bg-slate-50"
          >
            {t('Open Fertilizer Planner', 'সার পরিকল্পনা খুলুন')}
          </Link>
        </div>
      </section>
    </>
  );
}
