import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Pause,
  Play,
  Sprout,
  Map,
  FlaskConical,
  Waves,
  Sparkles,
  Landmark,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface SlideItem {
  num: string;
  icon: typeof Sprout;
  tabEn: string;
  tabBn: string;
  badgeEn: string;
  badgeBn: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  pointsEn: string[];
  pointsBn: string[];
  primaryTo: string;
  primaryEn: string;
  primaryBn: string;
  secondaryTo: string;
  secondaryEn: string;
  secondaryBn: string;
  image: string;
  statLabelEn: string;
  statLabelBn: string;
  statValueEn: string;
  statValueBn: string;
}

const SLIDES: SlideItem[] = [
  {
    num: '01',
    icon: Sprout,
    tabEn: 'Crop Doctor',
    tabBn: 'ফসল ডাক্তার',
    badgeEn: 'Crop Guidance & Field Reports',
    badgeBn: 'ফসলের পরামর্শ ও মাঠের প্রতিবেদন',
    titleEn: 'Check crop symptoms, planting windows & local soil advice',
    titleBn: 'ফসলের লক্ষণ, বপনের উপযুক্ত সময় ও মাটির পরামর্শ জানুন',
    descEn:
      'Capture up to 5 field photos, log rice symptoms by district and growth stage, and inspect ideal planting/harvest windows across Bangladesh.',
    descBn:
      'আক্রান্ত গাছের সর্বোচ্চ ৫টি ছবি যোগ করুন, জেলা ও বৃদ্ধির ধাপ অনুযায়ী প্রতিবেদন সংরক্ষণ করুন এবং উপযুক্ত ফসলের মৌসুম দেখুন।',
    pointsEn: [
      'Planting & harvest windows for major local crops',
      'Division-level soil pH & adaptation tips',
      'Offline-ready photo field reports & BRRI link',
    ],
    pointsBn: [
      'প্রধান ফসলের বপন ও কাটার সঠিক সময়কাল',
      'বিভাগভিত্তিক মাটির pH ও অভিযোজন পরামর্শ',
      'ছবিসহ মাঠের প্রতিবেদন সংরক্ষণ ও ব্রি লিংক',
    ],
    primaryTo: '/rice-doctor',
    primaryEn: 'Open Crop Doctor',
    primaryBn: 'ফসল ডাক্তার খুলুন',
    secondaryTo: '/surveillance',
    secondaryEn: 'View Pest Watch',
    secondaryBn: 'পোকা নজরদারি দেখুন',
    image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'Coverage',
    statLabelBn: 'কভারেজ',
    statValueEn: '64 Districts · EN & বাংলা',
    statValueBn: '৬৪ জেলা · বাংলা ও ইংরেজি',
  },
  {
    num: '02',
    icon: Map,
    tabEn: 'Farm & Soil Map',
    tabBn: 'মাঠের মানচিত্র',
    badgeEn: 'Live Geo-Intelligence',
    badgeBn: 'লাইভ আবহাওয়া ও মাটির মানচিত্র',
    titleEn: 'Explore live weather, soil moisture & crop suitability anywhere in BD',
    titleBn: 'বাংলাদেশের যেকোনো স্থানে লাইভ আবহাওয়া, মাটি ও ফসলের উপযোগিতা দেখুন',
    descEn:
      'Tap any village or agricultural hub on the interactive Bangladesh map to get Open-Meteo 7-day forecasts, SoilGrids topsoil pH, and irrigation advice.',
    descBn:
      'মানচিত্রের যেকোনো জেলা বা গ্রামে ক্লিক করলেই ৭ দিনের আবহাওয়া পূর্বাভাস, মাটির আর্দ্রতা, pH এবং সেচ পরামর্শ দেখতে পাবেন।',
    pointsEn: [
      '14 agro-ecological hubs + tap-anywhere GPS pin',
      'Street, Satellite & Dark map layers',
      'Live irrigation & pest risk scoring',
    ],
    pointsBn: [
      '১৪টি কৃষি অঞ্চল ও যেকোনো স্থানের জিপিএস তথ্য',
      'সাধারণ, স্যাটেলাইট ও ডার্ক ম্যাপ ভিউ',
      'তাৎক্ষণিক সেচ ও রোগ-পোকার ঝুঁকি বিশ্লেষণ',
    ],
    primaryTo: '/farm-map',
    primaryEn: 'Explore Farm Map',
    primaryBn: 'মানচিত্র দেখুন',
    secondaryTo: '/amar-krishi-kendro',
    secondaryEn: '3D Climate Studio',
    secondaryBn: 'আমার কৃষি কেন্দ্র (3D)',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'Live Data',
    statLabelBn: 'লাইভ তথ্য',
    statValueEn: 'Open-Meteo + SoilGrids',
    statValueBn: 'আবহাওয়া ও মৃত্তিকা তথ্য',
  },
  {
    num: '03',
    icon: FlaskConical,
    tabEn: 'Fertilizer Sim',
    tabBn: 'সার ও ফলন হিসাব',
    badgeEn: 'Input & Profit Estimator',
    badgeBn: 'সারের মাত্রা ও লাভ-খরচ হিসাব',
    titleEn: 'Estimate Urea, TSP, MoP & Gypsum doses for your exact plot size',
    titleBn: 'আপনার জমির মাপ অনুযায়ী ইউরিয়া, টিএসপি, এমওপি ও জিপসাম হিসাব করুন',
    descEn:
      'Select your crop, land size (decimal, bigha, acre or hectare), soil fertility, and manure inputs to see split application schedules and estimated returns.',
    descBn:
      'ফসল, জমির পরিমাণ (শতাংশ, বিঘা, একর বা হেক্টর) এবং জৈব সারের তথ্য দিয়ে ধাপে ধাপে সার প্রয়োগ সূচি ও সম্ভাব্য ফলন জানুন।',
    pointsEn: [
      'Supports decimal, bigha, acre & hectare units',
      'Stage-by-stage split application schedule',
      'Transparent cost, yield & BCR estimates',
    ],
    pointsBn: [
      'শতাংশ, বিঘা, একর ও হেক্টর এককে সহজ হিসাব',
      'চারা থেকে থোড় পর্যন্ত ধাপে ধাপে সার সূচি',
      'সম্ভাব্য খরচ, ফলন ও লাভ-খরচ অনুপাত (BCR)',
    ],
    primaryTo: '/simulator',
    primaryEn: 'Open Fertilizer Planner',
    primaryBn: 'সার ক্যালকুলেটর খুলুন',
    secondaryTo: '/planner',
    secondaryEn: 'Save to Field Checklist',
    secondaryBn: 'কাজের তালিকায় রাখুন',
    image: 'https://images.unsplash.com/photo-1499529112087-3cb3b73ceafb?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'Modelled Crops',
    statLabelBn: 'অন্তর্ভুক্ত ফসল',
    statValueEn: '9 Major BD Crops',
    statValueBn: '৯টি প্রধান ফসল',
  },
  {
    num: '04',
    icon: Waves,
    tabEn: 'Rivers & Alerts',
    tabBn: 'নদী ও দুর্যোগ সতর্কতা',
    badgeEn: 'Early Warning & Waterways',
    badgeBn: 'বন্যা, ঝড় ও নদীর আগাম সতর্কতা',
    titleEn: 'Track 11 major rivers and 7-day flood, storm & heat alerts',
    titleBn: '১১টি প্রধান নদীর প্রবাহ ও ৭ দিনের দুর্যোগ সতর্কতা অনুসরণ করুন',
    descEn:
      'Stay ahead of haor flash floods, heavy rainfall, coastal gusts, and cold/heat waves with practical crop-protection steps for every alert.',
    descBn:
      'হাওরের আকস্মিক বন্যা, অতিবৃষ্টি, ঘূর্ণিঝড়, দাবদাহ ও শৈত্যপ্রবাহের পূর্বাভাস এবং ফসল রক্ষায় করণীয় সম্পর্কে জানুন।',
    pointsEn: [
      '18 river discharge stations with 14-day outlook',
      'BMD-aligned rainfall, heat & cold thresholds',
      'Actionable field steps + 1090 / 16123 helplines',
    ],
    pointsBn: [
      '১৮টি নদী স্টেশনের ১৪ দিনের প্রবাহ পূর্বাভাস',
      'অতিবৃষ্টি, ঝড়, তাপপ্রবাহ ও শৈত্যপ্রবাহ সতর্কতা',
      'কৃষকের করণীয় ও ১০৯০ / ১৬১২৩ হেল্পলাইন',
    ],
    primaryTo: '/alerts',
    primaryEn: 'Check Disaster Alerts',
    primaryBn: 'দুর্যোগ সতর্কতা দেখুন',
    secondaryTo: '/rivers',
    secondaryEn: 'Open River Watch',
    secondaryBn: 'নদী পর্যবেক্ষণ খুলুন',
    image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'River Network',
    statLabelBn: 'নদী নেটওয়ার্ক',
    statValueEn: '18 Stations · 7-Day Scan',
    statValueBn: '১৮ স্টেশন · ৭ দিনের পূর্বাভাস',
  },
  {
    num: '05',
    icon: Sparkles,
    tabEn: '3D Crops & Care',
    tabBn: '3D ফসল ও পরিচর্যা',
    badgeEn: 'Interactive Learning & Scouting',
    badgeBn: 'ত্রিমাত্রিক মডেল ও ফসল পরিচর্যা',
    titleEn: 'Rotate local crops in 3D and scout pests & diseases early',
    titleBn: 'ত্রিমাত্রিক (3D) ফসলের বৃদ্ধি দেখুন এবং রোগ-পোকা দ্রুত চিনুন',
    descEn:
      'Inspect seedling, vegetative, flowering, and harvest stages in lightweight 3D, paired with practical scouting guides and responsible biotech education.',
    descBn:
      'চারা থেকে ফসল কাটা পর্যন্ত চারটি ধাপ ৩৬০° ঘুরিয়ে দেখুন এবং সমন্বিত বালাই ব্যবস্থাপনা ও জৈবপ্রযুক্তি সম্পর্কে জানুন।',
    pointsEn: [
      '360° touch-friendly 3D crop models',
      'Practical pest, disease, water & nutrition guides',
      'Bangladesh biosafety & crop breeding overview',
    ],
    pointsBn: [
      'মোবাইল-বান্ধব ৩৬০° ত্রিমাত্রিক ফসলের মডেল',
      'রোগ, পোকা, পুষ্টি ও সেচ সমস্যার সমাধান গাইড',
      'ফসল ও প্রাণিসম্পদ প্রজনন এবং জৈব-নিরাপত্তা শিক্ষা',
    ],
    primaryTo: '/crop-care',
    primaryEn: 'Browse Crop Care',
    primaryBn: 'ফসল পরিচর্যা দেখুন',
    secondaryTo: '/biotech',
    secondaryEn: 'Biotech Guide',
    secondaryBn: 'জৈবপ্রযুক্তি শিক্ষা',
    image: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'Visual Models',
    statLabelBn: 'ত্রিমাত্রিক মডেল',
    statValueEn: '4 Growth Stages · 360°',
    statValueBn: '৪টি বৃদ্ধির ধাপ · ৩৬০°',
  },
  {
    num: '06',
    icon: Landmark,
    tabEn: 'Calendar & Finance',
    tabBn: 'পঞ্জিকা ও কৃষি ঋণ',
    badgeEn: 'Seasonal Planning & Budgeting',
    badgeBn: 'ফসল পঞ্জিকা ও মৌসুমি বাজেট',
    titleEn: 'Plan Rabi & Kharif seasons and prepare your seasonal farm budget',
    titleBn: 'রবি ও খরিফ মৌসুমের পরিকল্পনা এবং কৃষি বাজেট তৈরি করুন',
    descEn:
      'Check month-by-month crop activities across Bangladesh and calculate transparent illustrative repayment schedules for regulated agricultural banks & MFIs.',
    descBn:
      'বারো মাসের ফসল পঞ্জিকা দেখুন এবং কৃষি ব্যাংক ও অনুমোদিত সংস্থার ঋণের স্বচ্ছ উদাহরণ কিস্তি হিসাব করুন।',
    pointsEn: [
      '12-month Rabi, Kharif-1 & Kharif-2 crop calendar',
      'Seasonal input budget & credit-gap calculator',
      'Directory of BKB, RAKUB & MRA-regulated programs',
    ],
    pointsBn: [
      '১২ মাসের রবি, খরিফ-১ ও খরিফ-২ ফসল পঞ্জিকা',
      'বীজ, সার ও সেচ খরচের সহজ মৌসুমি বাজেট',
      'কৃষি ব্যাংক, রাকাব ও পিকেএসএফ সংস্থার তথ্য',
    ],
    primaryTo: '/calendar',
    primaryEn: 'Open Crop Calendar',
    primaryBn: 'ফসল পঞ্জিকা খুলুন',
    secondaryTo: '/microfinance',
    secondaryEn: 'Agri Finance Guide',
    secondaryBn: 'কৃষি ঋণ সহায়তা',
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=85',
    statLabelEn: 'Year-Round',
    statLabelBn: 'সারা বছর',
    statValueEn: '12 Months · 3 Seasons',
    statValueBn: '১২ মাস · ৩টি কৃষি মৌসুম',
  },
];

const AUTO_MS = 4500;

export function FeatureSlider() {
  const { bn, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [playing, hovered]);

  const slide = SLIDES[index];
  const Icon = slide.icon;

  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <section
      aria-label={t('Platform feature tour', 'প্ল্যাটফর্মের প্রধান সেবাসমূহ')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        if (Math.abs(dx) > 45) {
          if (dx < 0) next();
          else prev();
        }
        touchStartX.current = null;
      }}
      className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-3xl border border-emerald-950/10 bg-white shadow-xl shadow-emerald-950/[0.06]">
        {/* Top Quick-Jump Slider Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#f6faf4] px-4 py-3 sm:px-6">
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {SLIDES.map((s, i) => {
              const TabIcon = s.icon;
              const active = i === index;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#173e2a] text-white shadow-xs'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-emerald-50 hover:text-[#142b1e]'
                  }`}
                >
                  <TabIcon className={`h-3.5 w-3.5 ${active ? 'text-lime-300' : 'text-emerald-700'}`} />
                  <span>{bn ? s.tabBn : s.tabEn}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slider' : 'Play slider'}
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-emerald-600 hover:text-emerald-800"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous feature"
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-[#F4C430]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next feature"
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-[#F4C430]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Slide Content */}
        <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-[1.08fr_0.92fr] lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-800 ring-1 ring-emerald-200/70">
              <span className="rounded-full bg-[#173e2a] px-2 py-0.5 text-[10px] text-lime-300">
                {slide.num} / 0{SLIDES.length}
              </span>
              <span>{bn ? slide.badgeBn : slide.badgeEn}</span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-[#142b1e] sm:text-3xl">
              {bn ? slide.titleBn : slide.titleEn}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {bn ? slide.descBn : slide.descEn}
            </p>

            <ul className="mt-5 space-y-2">
              {(bn ? slide.pointsBn : slide.pointsEn).map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-xs font-medium text-slate-700 sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={slide.primaryTo}
                className="group inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-emerald-800"
              >
                <span>{bn ? slide.primaryBn : slide.primaryEn}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to={slide.secondaryTo}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f8faf7] px-4 py-3 text-xs font-bold text-[#142b1e] transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                <span>{bn ? slide.secondaryBn : slide.secondaryEn}</span>
              </Link>
            </div>
          </div>

          {/* Visual Card */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#123b27] shadow-lg">
            <img
              src={slide.image}
              alt={bn ? slide.titleBn : slide.titleEn}
              className="h-[250px] w-full object-cover transition-all duration-500 sm:h-[310px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091f14]/85 via-[#091f14]/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0c251a]/85 px-4 py-3 text-white backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-[#123b27]">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-lime-300">
                    {bn ? slide.statLabelBn : slide.statLabelEn}
                  </p>
                  <p className="text-xs font-extrabold sm:text-sm">
                    {bn ? slide.statValueBn : slide.statValueEn}
                  </p>
                </div>
              </div>

              {/* Mobile Prev / Next */}
              <div className="flex items-center gap-1 sm:hidden">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous slide"
                  className="rounded-lg bg-white/15 p-1.5 text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className="rounded-lg bg-white/15 p-1.5 text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-[#fbfdf9] px-6 py-2.5 text-[11px] text-slate-500">
          <span>
            {t('Quick Tour: Swipe or click any tab above', 'দ্রুত পরিচিতি: উপরের যেকোনো ট্যাবে ক্লিক করুন বা সোয়াইপ করুন')}
          </span>
          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, i) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-7 bg-[#173e2a]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
