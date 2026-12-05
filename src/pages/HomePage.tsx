import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CloudSun,
  Dna,
  Droplets,
  FlaskConical,
  Landmark,
  Map,
  Sparkles,
  Sprout,
  Waves,
} from 'lucide-react';
import { HeroSplit } from '../components/HeroSplit';
import { FeatureSlider } from '../components/FeatureSlider';
import { Crop3DViewer } from '../components/Crop3DViewer';
import { useLanguage } from '../context/LanguageContext';
import { CROP_GUIDELINES, type CropId } from '../friendProject/data/agricultureData';

const TOOLS = [
  {
    to: '/rice-doctor',
    icon: Sprout,
    number: '01',
    titleEn: 'Crop Doctor',
    titleBn: 'ফসল ডাক্তার',
    descEn: 'Check crop planting windows, regional soil tips, and save up to 5 field symptom photos.',
    descBn: 'ফসলের বপনকাল, মাটির পরামর্শ দেখুন এবং সর্বোচ্চ ৫টি আক্রান্ত গাছের ছবি সংরক্ষণ করুন।',
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/farm-map',
    icon: Map,
    number: '02',
    titleEn: 'Know Your Field',
    titleBn: 'আপনার মাঠ জানুন',
    descEn: 'Search or tap any Bangladesh area for live weather, soil moisture, pH, and crop suitability.',
    descBn: 'বাংলাদেশের যেকোনো এলাকা খুঁজে লাইভ আবহাওয়া, মাটির আর্দ্রতা ও ফসলের উপযোগিতা দেখুন।',
    color: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/calendar',
    icon: CalendarDays,
    number: '03',
    titleEn: 'Plan the Season',
    titleBn: 'মৌসুম পরিকল্পনা',
    descEn: 'Browse month-by-month Rabi, Kharif-1 and Kharif-2 sowing, care, and harvest tasks.',
    descBn: 'রবি, খরিফ-১ ও খরিফ-২ মৌসুমে প্রতি মাসের বপন, পরিচর্যা ও ফসল কাটার নির্দেশিকা।',
    color: 'bg-amber-100 text-amber-700',
  },
  {
    to: '/simulator',
    icon: FlaskConical,
    number: '04',
    titleEn: 'Plan Farm Inputs',
    titleBn: 'সার ও উপকরণ হিসাব',
    descEn: 'Estimate Urea, TSP, MoP & Gypsum doses, split schedules, expected yield, and profit.',
    descBn: 'জমির মাপ ও অভিজ্ঞতা অনুযায়ী সারের মাত্রা, প্রয়োগ সূচি, সম্ভাব্য ফলন ও লাভ হিসাব করুন।',
    color: 'bg-violet-100 text-violet-700',
  },
];

const QUICK_LINKS = [
  {
    to: '/crop-care',
    icon: Sprout,
    titleEn: 'Crop Care Guide',
    titleBn: 'ফসল পরিচর্যা গাইড',
    descEn: 'Scout common crop pests, diseases, and water stress early.',
    descBn: 'সাধারণ রোগ, পোকা ও সেচ সমস্যার লক্ষণ ও করণীয় জানুন।',
  },
  {
    to: '/biotech',
    icon: Dna,
    titleEn: 'Crop & Animal Biotech',
    titleBn: 'ফসল ও প্রাণিসম্পদ জৈবপ্রযুক্তি',
    descEn: 'Learn breeding, biosafety, animal welfare, and Bangladesh rules.',
    descBn: 'উন্নত জাত, জৈব-নিরাপত্তা, প্রাণীর কল্যাণ ও সরকারি নীতিমালা জানুন।',
  },
  {
    to: '/microfinance',
    icon: Landmark,
    titleEn: 'Microfinance Support',
    titleBn: 'কৃষি বাজেট ও ঋণ সহায়তা',
    descEn: 'Build a seasonal budget and compare regulated agri credit options.',
    descBn: 'মৌসুমি বাজেট তৈরি করুন ও কৃষি ব্যাংকের ঋণের তথ্য দেখুন।',
  },
  {
    to: '/rivers',
    icon: Waves,
    titleEn: 'River Watch & Alerts',
    titleBn: 'নদী পর্যবেক্ষণ ও সতর্কতা',
    descEn: 'Track 18 river gauge stations and waterway routes across BD.',
    descBn: '১৮টি নদী স্টেশনের প্রবাহ ও নৌপথের তথ্য দেখুন।',
  },
];

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

const MONTH_CROPS: Record<number, { en: string[]; bn: string[] }> = {
  0: { en: ['Boro rice care', 'Potato harvest', 'Wheat & mustard'], bn: ['বোরো ধানের পরিচর্যা', 'আলু উত্তোলন', 'গম ও সরিষা'] },
  1: { en: ['Boro irrigation', 'Hybrid maize', 'Winter vegetables'], bn: ['বোরো সেচ ব্যবস্থাপনা', 'হাইব্রিড ভুট্টা', 'শীতকালীন সবজি'] },
  2: { en: ['Boro harvest prep', 'Jute sowing', 'Aus rice'], bn: ['বোরো কাটার প্রস্তুতি', 'পাট বপন', 'আউশ ধান'] },
  3: { en: ['Haor Boro harvest', 'Jute weeding', 'Aus rice'], bn: ['হাওরের বোরো কর্তন', 'পাটের আগাছা দমন', 'আউশ ধান'] },
  4: { en: ['Aman seedbeds', 'Aus care', 'Jute growth'], bn: ['আমন বীজতলা', 'আউশ পরিচর্যা', 'পাটের বৃদ্ধি'] },
  5: { en: ['Aman transplanting', 'Aus harvest', 'Jute harvest'], bn: ['আমন রোপণ', 'আউশ কর্তন', 'পাট কাটা ও জাগ'] },
  6: { en: ['Aman transplanting', 'Drainage checks', 'Monsoon vegetables'], bn: ['আমন রোপণ', 'নালা পরিষ্কার', 'বর্ষাকালীন সবজি'] },
  7: { en: ['Aman scouting', 'Bund & drain care', 'Seed saving'], bn: ['আমন ক্ষেত পরিদর্শন', 'আইল ও নালা রক্ষণাবেক্ষণ', 'বীজ সংরক্ষণ'] },
  8: { en: ['Aman flowering care', 'Early Rabi prep', 'Potato seed'], bn: ['আমনের থোড় পরিচর্যা', 'আগাম রবি প্রস্তুতি', 'বীজ আলু সংগ্রহ'] },
  9: { en: ['Aman harvest prep', 'Mustard sowing', 'Winter nurseries'], bn: ['আমন কাটার প্রস্তুতি', 'সরিষা বপন', 'শীতের সবজি চারা'] },
  10: { en: ['Aman harvest', 'Boro seedbeds', 'Wheat & potato'], bn: ['আমন ধান কাটা', 'বোরো বীজতলা', 'গম ও আলু বপন'] },
  11: { en: ['Boro transplanting', 'Potato care', 'Mustard & wheat'], bn: ['বোরো চারা রোপণ', 'আলুর পরিচর্যা', 'সরিষা ও গম'] },
};

export function HomePage() {
  const { bn, t } = useLanguage();
  const monthIndex = new Date().getMonth();
  const [doctorCrop, setDoctorCrop] = useState<CropId>('boro-rice');
  const cropInfo = CROP_GUIDELINES[doctorCrop];
  const langKey = bn ? 'bn' : 'en';

  return (
    <>
      <HeroSplit />

      {/* Current Month Strip */}
      <section className="relative z-10 mx-auto -mt-7 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-emerald-950/[0.07] sm:grid-cols-[1.15fr_2fr]">
          <div className="flex items-center gap-4 bg-[#eff8ee] p-5 sm:p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-800">
                {t('This Month in the Field', 'এই মাসের মাঠের কাজ')}
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-[#142b1e]">
                {bn ? `${MONTHS_BN[monthIndex]} মাসের কৃষি নোট` : `${MONTHS_EN[monthIndex]} growing notes`}
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 p-5 sm:p-6">
            {MONTH_CROPS[monthIndex][langKey].map((crop, i) => (
              <span
                key={crop}
                className={`rounded-full px-3 py-2 text-xs font-bold ${
                  i === 0 ? 'bg-[#163e2a] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {crop}
              </span>
            ))}
            <Link
              to="/calendar"
              className="ml-auto inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 hover:text-emerald-600"
            >
              <span>{t('Full calendar', 'পূর্ণ পঞ্জিকা')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Fast Interactive Feature Tour Slider */}
      <div id="quick-tour">
        <FeatureSlider />
      </div>

      {/* 4 Core Tools Grid (Fixed 4-column desktop grid) */}
      <section className="kb-reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
              {t('Core Farming Workflow', 'প্রধান চারটি কৃষি সেবা')}
            </p>
            <h2 className="mt-2 max-w-xl text-2xl font-extrabold tracking-tight text-[#142b1e] sm:text-4xl">
              {t(
                'Good farming decisions start with clear local information.',
                'সঠিক তথ্যেই শুরু হয় লাভজনক ও নিরাপদ চাষাবাদ।'
              )}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-500">
            {t(
              'Jump straight to crop diagnostics, live soil & weather maps, seasonal calendars, or input planning.',
              'ফসল নির্ণয়, মাটি ও আবহাওয়ার মানচিত্র, ফসল পঞ্জিকা কিংবা সারের হিসাবে সরাসরি চলে যান।'
            )}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map(({ to, icon: Icon, number, titleEn, titleBn, descEn, descBn, color }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-950/[0.06]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-extrabold tracking-widest text-slate-300">{number}</span>
                </div>
                <h3 className="mt-5 text-base font-extrabold text-[#142b1e]">
                  {bn ? titleBn : titleEn}
                </h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">{bn ? descBn : descEn}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800">
                <span>{t('Open tool', 'টুল খুলুন')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Crop Doctor Selector Widget */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-3xl border border-emerald-900/10 bg-[#f3f8ef] p-5 sm:p-8 lg:grid-cols-[.88fr_1.12fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
              {t('Instant Crop Lookup', 'তাৎক্ষণিক ফসল নির্দেশিকা')}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">
              {t('Check planting & harvest windows fast', 'ফসলের বপন ও কাটার সময় দ্রুত দেখুন')}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {t(
                'Pick any local crop below to preview its growing season, planting time, harvest window, and weather adaptation tip.',
                'যেকোনো ফসল নির্বাচন করলেই তার মৌসুম, বপনের সময়, ফসল কাটার সময় এবং আবহাওয়া পরামর্শ দেখতে পাবেন।'
              )}
            </p>
            <label className="mt-4 block text-xs font-bold text-slate-700">
              {t('Select crop', 'ফসল নির্বাচন করুন')}
              <select
                value={doctorCrop}
                onChange={(event) => setDoctorCrop(event.target.value as CropId)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-semibold outline-none focus:border-emerald-600"
              >
                {Object.values(CROP_GUIDELINES).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.emoji} {item.name[langKey]}
                  </option>
                ))}
              </select>
            </label>
            <Link
              to={`/rice-doctor?crop=${doctorCrop}`}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <span>{t('Open Full Crop Doctor', 'পূর্ণ ফসল ডাক্তার খুলুন')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-white bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-start gap-3">
              <span className="text-4xl">{cropInfo.emoji}</span>
              <div>
                <h3 className="text-xl font-extrabold text-[#142b1e]">{cropInfo.name[langKey]}</h3>
                <p className="mt-1 text-xs font-semibold text-emerald-800">{cropInfo.season[langKey]}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#f6f8f3] p-3">
                <span className="block text-[11px] text-slate-500">
                  {t('Planting window', 'বপনের সময়')}
                </span>
                <b className="mt-1 block text-sm text-[#142b1e]">{cropInfo.plantingWindow[langKey]}</b>
              </div>
              <div className="rounded-xl bg-[#f6f8f3] p-3">
                <span className="block text-[11px] text-slate-500">
                  {t('Harvest time', 'ফসল কাটার সময়')}
                </span>
                <b className="mt-1 block text-sm text-[#142b1e]">{cropInfo.harvestWindow[langKey]}</b>
              </div>
            </div>
            <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-950">
              {cropInfo.weatherImpact.adaptation[langKey]}
            </p>
            <p className="mt-2 text-[11px] text-slate-500">
              {t(
                'General guidance only. Confirm major planting decisions with your local Upazila Agriculture Officer.',
                'সাধারণ নির্দেশিকা মাত্র। বড় সিদ্ধান্তের আগে স্থানীয় উপসহকারী কৃষি কর্মকর্তার পরামর্শ নিন।'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Feature Story Banner */}
      <section className="overflow-hidden bg-[#f3f7f1]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.92fr_1.08fr] lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              {t('Built around your farm', 'আপনার খামারের প্রয়োজনে গড়া')}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#142b1e] sm:text-4xl">
              {t('Small steps today.', 'আজকের ছোট প্রস্তুতি,')}
              <br />
              <span className="text-emerald-700">
                {t('A stronger harvest tomorrow.', 'আগামীকালের সমৃদ্ধ ফলন।')}
              </span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600">
              {t(
                'KrishokBondhu AI brings weather, soil profiles, river warnings, and fertilizer planning together so you spend less time searching and more time caring for your land.',
                'কৃষক বন্ধু AI আবহাওয়া, মাটির তথ্য, নদীর সতর্কতা এবং সার পরিকল্পনাকে এক জায়গায় নিয়ে এসেছে, যেন আপনি সহজে ও দ্রুত সঠিক সিদ্ধান্ত নিতে পারেন।'
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                <span>{t('Start a field plan', 'মাঠের তালিকা শুরু করুন')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/alerts"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-5 py-3 text-xs font-bold text-[#173e2a] hover:bg-emerald-50"
              >
                {t('Check 7-day hazard alerts', '৭ দিনের দুর্যোগ সতর্কতা')}
              </Link>
            </div>
          </div>

          <div className="relative min-h-[320px] sm:min-h-[380px]">
            <div className="absolute inset-4 rounded-[2rem] bg-[#173e2a]" />
            <img
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=85"
              alt={t('Healthy rice plants growing in a farm field', 'মাঠে বেড়ে ওঠা সতেজ ধান গাছ')}
              className="absolute inset-0 h-full w-full rounded-[2rem] object-cover shadow-xl"
            />
            <div className="kb-glass-card absolute -bottom-3 left-2 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3.5 shadow-xl backdrop-blur sm:-left-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Droplets className="h-5 w-5" />
              </span>
              <span>
                <b className="block text-xs text-[#142b1e]">
                  {t('Weather · Water · Timing', 'আবহাওয়া · পানি · সঠিক সময়')}
                </b>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {t('Clearer insight for the season ahead.', 'সামনের মৌসুমের স্পষ্ট ধারণা।')}
                </span>
              </span>
            </div>
            <div className="kb-glass-card kb-float-delay absolute -right-1 top-4 flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-xl backdrop-blur sm:-right-4 sm:top-10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <CloudSun className="h-4 w-4" />
              </span>
              <span className="text-xs font-extrabold text-[#142b1e]">
                {t('Made for Bangladesh', 'বাংলাদেশের কৃষির উপযোগী')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Crop Visualizer */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
              {t('3D Crop Visualizer · 36 Local Crops', 'ত্রিমাত্রিক (3D) ফসল মডেল · ৩৬টি দেশীয় ফসল')}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">
              {t(
                'Inspect 36 Bangladesh crops in 3D across growth stages',
                'বৃদ্ধির ৪টি ধাপে ৩৬টি ফসলের ত্রিমাত্রিক (3D) মডেল ঘুরিয়ে দেখুন'
              )}
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {t(
              'Rotate 360° and compare Seedling, Vegetative, Flowering, and Harvest stages.',
              '৩৬০° ঘুরিয়ে চারা, বাড়ন্ত, ফুল/থোড় ও পরিপক্ব ধাপ তুলনা করুন।'
            )}
          </span>
        </div>
        <Crop3DViewer defaultCrop="rice" />
      </section>

      {/* More Tools Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
              {t('More Ways to Plan', 'আরও প্রয়োজনীয় সেবা')}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">
              {t('Explore specialist guides & support', 'বিশেষায়িত গাইড ও কৃষি সহায়তা')}
            </h2>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map(({ to, icon: Icon, titleEn, titleBn, descEn, descBn }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-sm text-[#142b1e]">{bn ? titleBn : titleEn}</b>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  {bn ? descBn : descEn}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
