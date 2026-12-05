import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, CloudSun, Leaf, Sprout } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useLanguage } from '../context/LanguageContext';

interface CropTask {
  en: string;
  bn: string;
  workEn: string;
  workBn: string;
  noteEn: string;
  noteBn: string;
}

interface MonthPlan {
  seasonEn: string;
  seasonBn: string;
  focusEn: string;
  focusBn: string;
  crops: CropTask[];
}

const MONTHS = [
  { en: 'January', bn: 'জানুয়ারি', shortEn: 'Jan', shortBn: 'জানু' },
  { en: 'February', bn: 'ফেব্রুয়ারি', shortEn: 'Feb', shortBn: 'ফেব্রু' },
  { en: 'March', bn: 'মার্চ', shortEn: 'Mar', shortBn: 'মার্চ' },
  { en: 'April', bn: 'এপ্রিল', shortEn: 'Apr', shortBn: 'এপ্রিল' },
  { en: 'May', bn: 'মে', shortEn: 'May', shortBn: 'মে' },
  { en: 'June', bn: 'জুন', shortEn: 'Jun', shortBn: 'জুন' },
  { en: 'July', bn: 'জুলাই', shortEn: 'Jul', shortBn: 'জুলাই' },
  { en: 'August', bn: 'আগস্ট', shortEn: 'Aug', shortBn: 'আগস্ট' },
  { en: 'September', bn: 'সেপ্টেম্বর', shortEn: 'Sep', shortBn: 'সেপ্টে' },
  { en: 'October', bn: 'অক্টোবর', shortEn: 'Oct', shortBn: 'অক্টো' },
  { en: 'November', bn: 'নভেম্বর', shortEn: 'Nov', shortBn: 'নভে' },
  { en: 'December', bn: 'ডিসেম্বর', shortEn: 'Dec', shortBn: 'ডিসে' },
];

const PLANS: MonthPlan[] = [
  {
    seasonEn: 'Rabi', seasonBn: 'রবি মৌসুম',
    focusEn: 'Dry season · cool weather', focusBn: 'শুষ্ক ও শীতল আবহাওয়া',
    crops: [
      { en: 'Boro rice', bn: 'বোরো ধান', workEn: 'Prepare nurseries, transplant seedlings where ready, and manage shallow standing water.', workBn: 'বীজতলা পরিচর্যা করুন, প্রস্তুত জমিতে চারা রোপণ করুন এবং পরিমিত পানি ধরে রাখুন।', noteEn: 'Check irrigation access and level the field before transplanting.', noteBn: 'রোপণের আগে জমি সমান করুন ও সেচ ব্যবস্থা নিশ্চিত করুন।' },
      { en: 'Potato', bn: 'আলু', workEn: 'Scout for late blight in foggy weather and harvest early-planted plots carefully.', workBn: 'কুয়াশাচ্ছন্ন আবহাওয়ায় নাবি ধ্বসা রোগের দিকে নজর রাখুন এবং আগাম আলু সাবধানে তুলুন।', noteEn: 'Cure tubers in shade before cool, dry storage.', noteBn: 'সংরক্ষণের আগে ছায়ায় শুকিয়ে বাছাই করে রাখুন।' },
      { en: 'Wheat & mustard', bn: 'গম ও সরিষা', workEn: 'Monitor flowering and grain fill; apply light irrigation if topsoil dries.', workBn: 'ফুল ও দানা গঠনের সময় মাটি শুকালে হালকা সেচ দিন।', noteEn: 'Inspect mustard shoots early morning for aphids.', noteBn: 'সরিষায় জাব পোকার আক্রমণ নিয়মিত পর্যবেক্ষণ করুন।' },
    ],
  },
  {
    seasonEn: 'Rabi', seasonBn: 'রবি মৌসুম',
    focusEn: 'Cool season · rising warmth', focusBn: 'শীতের শেষ ও মৃদু উষ্ণতা',
    crops: [
      { en: 'Boro rice', bn: 'বোরো ধান', workEn: 'Maintain Alternate Wetting & Drying (AWD) irrigation and scheduled urea top-dress.', workBn: 'পর্যায়ক্রমে ভেজানো ও শুকানো (AWD) পদ্ধতিতে সেচ দিন এবং ইউরিয়া উপরি প্রয়োগ করুন।', noteEn: 'Keep plots weed-free during active tillering.', noteBn: 'কুশি গজানোর সময় আগাছা পরিষ্কার রাখুন।' },
      { en: 'Hybrid maize', bn: 'হাইব্রিড ভুট্টা', workEn: 'Top-dress fertilizer in stages and check whorls for fall armyworm.', workBn: 'ধাপে ধাপে সার উপরি প্রয়োগ করুন এবং ফল আর্মিওয়ার্ম পোকা পরীক্ষা করুন।', noteEn: 'Irrigate before tasselling to prevent moisture stress.', noteBn: 'মোচা আসার আগে পানির ঘাটতি হতে দেবেন না।' },
      { en: 'Winter vegetables', bn: 'শীতকালীন সবজি', workEn: 'Harvest mature produce regularly and maintain even bed moisture.', workBn: 'পরিপক্ব সবজি নিয়মিত সংগ্রহ করুন এবং বেডে পরিমিত আর্দ্রতা রাখুন।', noteEn: 'Remove diseased leaves and protect pollinators.', noteBn: 'রোগাক্রান্ত পাতা সরিয়ে ফেলুন এবং পরাগায়নকারী পোকা রক্ষা করুন।' },
    ],
  },
  {
    seasonEn: 'Kharif-1', seasonBn: 'খরিফ-১ মৌসুম',
    focusEn: 'Pre-monsoon · warm & dry', focusBn: 'প্রাক-বর্ষা · উষ্ণ ও শুষ্ক',
    crops: [
      { en: 'Boro rice', bn: 'বোরো ধান', workEn: 'Monitor panicle initiation, flowering, and early maturity in haor basins.', workBn: 'থোড় ও ফুল আসার সময় জমিতে পর্যাপ্ত রস রাখুন এবং হাওরে আগাম পাকা ধান পর্যবেক্ষণ করুন।', noteEn: 'Haor farmers should track 7-day flash-flood bulletins closely.', noteBn: 'হাওরাঞ্চলে পাহাড়ি ঢল ও আগাম বন্যার সতর্কবার্তা নিয়মিত দেখুন।' },
      { en: 'Jute', bn: 'পাট', workEn: 'Sow into moist, finely prepared soil and thin crowded seedlings.', workBn: 'জো থাকা জমিতে পাট বীজ বপন করুন এবং চারা পাতলা ও আগাছামুক্ত রাখুন।', noteEn: 'Early weeding boosts fibre stalk height.', noteBn: 'প্রাথমিক অবস্থায় আগাছা দমন করলে আঁশের মান ভালো হয়।' },
      { en: 'Aus rice', bn: 'আউশ ধান', workEn: 'Prepare seedbeds or direct-sow drought/short-duration varieties.', workBn: 'স্বল্পমেয়াদি আউশ ধানের বীজতলা তৈরি বা সরাসরি বপন করুন।', noteEn: 'Select varieties matched to local rainfall.', noteBn: 'এলাকার বৃষ্টিপাত অনুযায়ী উপযুক্ত জাত বেছে নিন।' },
    ],
  },
  {
    seasonEn: 'Kharif-1', seasonBn: 'খরিফ-১ মৌসুম',
    focusEn: 'Pre-monsoon · Kalbaishakhi & flash-flood window', focusBn: 'কালবৈশাখী ও হাওরের ধান কাটার সময়',
    crops: [
      { en: 'Boro rice', bn: 'বোরো ধান', workEn: 'Harvest promptly once 80% of grains turn golden yellow, especially in low-lying haors.', workBn: 'শতকরা ৮০ ভাগ ধান পেকে গেলেই দ্রুত কেটে ফেলুন, বিশেষ করে হাওর ও নিচু জমিতে।', noteEn: 'Dry threshed paddy safely before storm showers.', noteBn: 'ঝড়-বৃষ্টির আগেই ধান মাড়াই ও শুকানোর ব্যবস্থা করুন।' },
      { en: 'Jute & Aus rice', bn: 'পাট ও আউশ ধান', workEn: 'Clear field drainage channels ahead of heavy pre-monsoon showers.', workBn: 'প্রাক-বর্ষার ভারী বৃষ্টির আগে জমির পানি নিষ্কাশন নালা পরিষ্কার রাখুন।', noteEn: 'Avoid fertilizer top-dressing right before heavy rain.', noteBn: 'ভারী বৃষ্টির ঠিক আগে সার প্রয়োগ থেকে বিরত থাকুন।' },
    ],
  },
  {
    seasonEn: 'Kharif-1', seasonBn: 'খরিফ-১ মৌসুম',
    focusEn: 'Late pre-monsoon · warm & humid', focusBn: 'উষ্ণ ও আর্দ্র আবহাওয়া',
    crops: [
      { en: 'Aus rice', bn: 'আউশ ধান', workEn: 'Complete transplanting and scout for stem borer and leaf folder.', workBn: 'আউশ রোপণ শেষ করুন এবং মাজরা ও পাতা মোড়ানো পোকা পর্যবেক্ষণ করুন।', noteEn: 'Use perches and light traps before considering sprays.', noteBn: 'কীটনাশকের আগে ডাল পুঁতে পাখি বসার ব্যবস্থা ও আলোক ফাঁদ ব্যবহার করুন।' },
      { en: 'Mango & litchi', bn: 'আম ও লিচু', workEn: 'Harvest mature orchards according to regional maturity calendars.', workBn: 'পরিপক্বতা পঞ্জিকা মেনে সঠিক সময়ে আম ও লিচু সংগ্রহ করুন।', noteEn: 'Avoid harvesting during midday heat.', noteBn: 'দুপুরের প্রখর রোদে ফল সংগ্রহ না করাই ভালো।' },
    ],
  },
  {
    seasonEn: 'Kharif-2', seasonBn: 'খরিফ-২ (বর্ষা)',
    focusEn: 'Monsoon onset · heavy rain', focusBn: 'বর্ষার শুরু · ভারী বৃষ্টিপাত',
    crops: [
      { en: 'Aman seedbeds', bn: 'আমন বীজতলা', workEn: 'Raise community or floating seedbeds on high land safe from submergence.', workBn: 'বন্যামুক্ত উঁচু জমিতে বা ভাসমান পদ্ধতিতে আমন ধানের বীজতলা তৈরি করুন।', noteEn: 'Keep submergence-tolerant BRRI dhan51/52 in flood-prone zones.', noteBn: 'বন্যাপ্রবণ এলাকায় জলমগ্নতা-সহিষ্ণু জাত (BRRI dhan51/52) বেছে নিন।' },
      { en: 'Jute', bn: 'পাট', workEn: 'Begin harvesting early-sown jute and arrange clean retting water.', workBn: 'আগাম বোনা পাট কাটা শুরু করুন এবং পরিষ্কার পানিতে জাগ দেওয়ার ব্যবস্থা করুন।', noteEn: 'Ribbon retting improves fibre grade where water is scarce.', noteBn: 'পানি কম থাকলে রিবন রেটিং পদ্ধতি ব্যবহার করুন।' },
    ],
  },
  {
    seasonEn: 'Kharif-2', seasonBn: 'খরিফ-২ (বর্ষা)',
    focusEn: 'Peak monsoon · transplanting', focusBn: 'ভরা বর্ষা · আমন রোপণ',
    crops: [
      { en: 'Aman rice', bn: 'আমন ধান', workEn: 'Transplant 25–30 day seedlings into puddled fields and maintain bunds.', workBn: '২৫–৩০ দিন বয়সী সুস্থ চারা রোপণ করুন এবং জমির আইল মেরামত রাখুন।', noteEn: 'Keep outlets open during extreme downpours.', noteBn: 'অতিবৃষ্টিতে অতিরিক্ত পানি বের হওয়ার পথ খোলা রাখুন।' },
      { en: 'Summer/monsoon vegetables', bn: 'বর্ষাকালীন সবজি', workEn: 'Grow gourds and trellis crops on raised beds with good drainage.', workBn: 'উঁচু বেড ও মাচায় লাউ, কুমড়া, ঝিঙে ও করলা চাষ করুন।', noteEn: 'Check roots after heavy rain for wilt.', noteBn: 'ভারী বৃষ্টির পর গোড়ায় পানি জমতে দেবেন না।' },
    ],
  },
  {
    seasonEn: 'Kharif-2', seasonBn: 'খরিফ-২ (বর্ষা)',
    focusEn: 'Monsoon · active growth', focusBn: 'বর্ষা · ফসলের বাড়ন্ত পর্যায়',
    crops: [
      { en: 'Aman rice', bn: 'আমন ধান', workEn: 'Apply scheduled urea top-dress when floodwater recedes to shallow level.', workBn: 'জমির পানি নিয়ন্ত্রিত অবস্থায় নির্ধারিত কিস্তিতে ইউরিয়া উপরি প্রয়োগ করুন।', noteEn: 'Scout dense humid canopies for sheath blight.', noteBn: 'ঘন জমিতে খোলপোড়া রোগের লক্ষণ খেয়াল করুন।' },
      { en: 'Aus harvest & Jute fibre', bn: 'আউশ কর্তন ও পাট শুকানো', workEn: 'Dry harvested Aus paddy and washed jute fibre carefully between rains.', workBn: 'বৃষ্টির ফাঁকে কাটা আউশ ধান এবং ধোয়া পাটের আঁশ ভালোভাবে শুকিয়ে নিন।', noteEn: 'Store fibre on raised dry platforms.', noteBn: 'শুকনো পাট মাটি থেকে উঁচু মাচায় সংরক্ষণ করুন।' },
    ],
  },
  {
    seasonEn: 'Kharif-2', seasonBn: 'খরিফ-২ (শরৎ)',
    focusEn: 'Late monsoon · receding water', focusBn: 'বর্ষার শেষ · পানি নামার সময়',
    crops: [
      { en: 'Aman rice', bn: 'আমন ধান', workEn: 'Protect booting and flowering stages from drought spells if rains pause.', workBn: 'বৃষ্টি কমে গেলে আমনের থোড় ও ফুল আসার সময় সম্পূরক সেচের ব্যবস্থা রাখুন।', noteEn: 'Watch light traps for brown planthopper (কারেন্ট পোকা).', noteBn: 'বাদামি গাছফড়িং (কারেন্ট পোকা) দেখা যায় কি না গাছের গোড়া পরীক্ষা করুন।' },
      { en: 'Early winter nurseries', bn: 'আগাম শীতকালীন সবজি চারা', workEn: 'Start poly-tunnel or raised nurseries for cauliflower, cabbage, and tomato.', workBn: 'ফুলকপি, বাঁধাকপি, টমেটো ও বেগুনের আগাম চারা উঁচু বীজতলায় তৈরি করুন।', noteEn: 'Shield tender seedlings from late monsoon downpours.', noteBn: 'হঠাৎ ভারী বৃষ্টি থেকে চারা ঢেকে রাখুন।' },
    ],
  },
  {
    seasonEn: 'Rabi', seasonBn: 'রবি মৌসুমের শুরু',
    focusEn: 'Post-monsoon transition', focusBn: 'হেমন্ত · রবি প্রস্তুতির সময়',
    crops: [
      { en: 'Early mustard & pulses', bn: 'আগাম সরিষা ও ডাল', workEn: 'Sow short-duration mustard (e.g. BARI Sarisha-14/17) as soon as residual moisture suits.', workBn: 'আমন কাটার পরপরই জো থাকা মাটিতে স্বল্পমেয়াদি সরিষা ও ডাল বপন করুন।', noteEn: 'Allows a timely Boro crop afterward on the same plot.', noteBn: 'এতে একই জমিতে সরিষার পর সময়মতো বোরো ধান চাষ করা যায়।' },
      { en: 'Winter vegetables', bn: 'শীতকালীন সবজি রোপণ', workEn: 'Transplant healthy seedlings into compost-enriched beds.', workBn: 'জৈব সার সমৃদ্ধ বেডে সবজির চারা রোপণ করুন।', noteEn: 'Water lightly right after transplanting.', noteBn: 'চারা রোপণের পরপরই হালকা সেচ দিন।' },
    ],
  },
  {
    seasonEn: 'Rabi', seasonBn: 'রবি মৌসুম',
    focusEn: 'Aman harvest & winter sowing', focusBn: 'আমন কাটা ও শীতকালীন বপন',
    crops: [
      { en: 'Aman harvest', bn: 'আমন ধান কর্তন', workEn: 'Harvest mature Aman paddy, dry to safe moisture (~12%), and store cleanly.', workBn: 'পাকা আমন ধান কেটে ভালোভাবে শুকিয়ে (~১২% আর্দ্রতা) সংরক্ষণ করুন।', noteEn: 'Protect harvested bundles from heavy night dew.', noteBn: 'রাতের কুয়াশা থেকে কাটা ধান ঢেকে রাখুন।' },
      { en: 'Potato & wheat', bn: 'আলু ও গম বপন', workEn: 'Plant certified disease-free seed tubers and sow wheat in optimal November window.', workBn: 'প্রত্যয়িত বীজ আলু রোপণ করুন এবং নভেম্বরের উপযুক্ত সময়ে গম বপন করুন।', noteEn: 'Late wheat sowing after November reduces yield.', noteBn: 'দেরিতে গম বপন করলে তাপমাত্রা বৃদ্ধির কারণে ফলন কমে যায়।' },
    ],
  },
  {
    seasonEn: 'Rabi', seasonBn: 'রবি মৌসুম',
    focusEn: 'Cool dry winter', focusBn: 'শীতকাল · বোরো বীজতলা ও রোপণ',
    crops: [
      { en: 'Boro nurseries & transplanting', bn: 'বোরো বীজতলা ও রোপণ', workEn: 'Protect Boro seedbeds from cold injury (cover at night if <10°C) and begin transplanting.', workBn: 'শৈত্যপ্রবাহে রাতে বীজতলা পলিথিন দিয়ে ঢেকে রাখুন এবং প্রস্তুত জমিতে চারা রোপণ শুরু করুন।', noteEn: 'Drain cold standing water from seedbeds in the morning.', noteBn: 'সকালে বীজতলার ঠান্ডা পানি বের করে নতুন পানি দিন।' },
      { en: 'Potato & mustard care', bn: 'আলু ও সরিষার পরিচর্যা', workEn: 'Earth up potato rows at 30 days and monitor foggy weather for blight.', workBn: '৩০ দিনে আলুর সারিতে মাটি তুলে দিন এবং ঘন কুয়াশায় মড়ক রোগের দিকে নজর রাখুন।', noteEn: 'Place bee boxes near mustard fields to boost pollination.', noteBn: 'সরিষা ক্ষেতের পাশে মৌবাক্স স্থাপন করলে ফলন বাড়ে।' },
    ],
  },
];

export function CalendarPage() {
  const { bn, t } = useLanguage();
  const [month, setMonth] = useState(new Date().getMonth());
  const [cropFilter, setCropFilter] = useState('ALL');
  const plan = PLANS[month];

  const crops = useMemo(
    () => (cropFilter === 'ALL' ? plan.crops : plan.crops.filter((c) => c.en === cropFilter)),
    [plan, cropFilter]
  );

  return (
    <>
      <PageHeader
        crumb={t('Crop Calendar', 'ফসল পঞ্জিকা')}
        eyebrow={t('Bangladesh Crop Seasons', 'বাংলাদেশের কৃষি মৌসুম')}
        title={t('Month-by-Month Crop Planning Guide', 'বারো মাসের ফসল ও মাঠের পঞ্জিকা')}
        subtitle={t(
          'Browse seasonal Rabi, Kharif-1, and Kharif-2 crop activities across Bangladesh. Local timing varies by district, elevation, and rainfall.',
          'রবি, খরিফ-১ ও খরিফ-২ মৌসুমে প্রতি মাসের বপন, পরিচর্যা ও ফসল কাটার নির্দেশিকা। জেলা ও আবহাওয়াভেদে সময় কিছুটা ভিন্ন হতে পারে।'
        )}
        image="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[.72fr_1.28fr]">
          {/* Month Picker Card */}
          <div className="rounded-2xl bg-[#123b27] p-5 text-white sm:p-6">
            <div className="flex items-center gap-2 text-lime-200">
              <CalendarDays className="h-4 w-4" />
              <span className="text-[10px] font-extrabold uppercase tracking-[.2em]">
                {t('Monthly Field Guide', 'মাসিক কৃষি নির্দেশিকা')}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMonth((m) => (m + 11) % 12);
                  setCropFilter('ALL');
                }}
                aria-label={t('Previous month', 'আগের মাস')}
                className="rounded-full border border-white/20 p-2 hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="text-center">
                <p className="text-2xl font-extrabold">{bn ? MONTHS[month].bn : MONTHS[month].en}</p>
                <p className="mt-1 text-xs text-emerald-100/75">{bn ? plan.focusBn : plan.focusEn}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMonth((m) => (m + 1) % 12);
                  setCropFilter('ALL');
                }}
                aria-label={t('Next month', 'পরের মাস')}
                className="rounded-full border border-white/20 p-2 hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/[.07] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-lime-200">
                {t('Growing Season', 'কৃষি মৌসুম')}
              </p>
              <p className="mt-1 text-lg font-extrabold">{bn ? plan.seasonBn : plan.seasonEn}</p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {MONTHS.map((m, i) => (
                <button
                  key={m.en}
                  type="button"
                  onClick={() => {
                    setMonth(i);
                    setCropFilter('ALL');
                  }}
                  className={`rounded-lg px-2 py-2 text-xs font-bold transition ${
                    i === month
                      ? 'bg-lime-300 text-[#123b27]'
                      : 'bg-white/[.06] text-emerald-50/75 hover:bg-white/[.12]'
                  }`}
                >
                  {bn ? m.shortBn : m.shortEn}
                </button>
              ))}
            </div>
          </div>

          {/* Tasks Column */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
                  {t('What to Focus On', 'এই মাসের করণীয়')}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-[#142b1e]">
                  {bn ? `${MONTHS[month].bn} মাসের মাঠের কাজ` : `Field notes for ${MONTHS[month].en}`}
                </h2>
              </div>

              <select
                aria-label={t('Filter by crop', 'ফসল অনুযায়ী দেখুন')}
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-emerald-600"
              >
                <option value="ALL">{t('All crops', 'সব ফসল')}</option>
                {plan.crops.map((c) => (
                  <option key={c.en} value={c.en}>
                    {bn ? c.bn : c.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 space-y-3">
              {crops.map((crop, index) => (
                <article
                  key={crop.en}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-950/[.04]"
                >
                  <div className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Sprout className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-[#142b1e]">{bn ? crop.bn : crop.en}</h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">
                          {t(`Priority ${index + 1}`, `অগ্রাধিকার ${index + 1}`)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {bn ? crop.workBn : crop.workEn}
                      </p>
                      <p className="mt-2 flex gap-2 text-xs leading-5 text-emerald-800">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{bn ? crop.noteBn : crop.noteEn}</span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-950">
              <CloudSun className="mr-2 inline h-4 w-4 text-amber-700" />
              {t(
                'Season dates shift with local rainfall and elevation. Check live forecasts and consult your local Upazila Agriculture Officer for variety-specific timing.',
                'বৃষ্টিপাত ও এলাকার উচ্চতাভেদে বপনের সময় কিছুটা পরিবর্তিত হতে পারে। স্থানীয় আবহাওয়া পূর্বাভাস দেখুন এবং কৃষি কর্মকর্তার পরামর্শ নিন।'
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/planner"
            className="group flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-5 transition hover:bg-emerald-100/70"
          >
            <span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                {t('Personal Checklist', 'নিজস্ব তালিকা')}
              </span>
              <b className="mt-1 block text-sm text-[#142b1e]">
                {t('Add tasks to your field planner', 'আপনার মাঠের তালিকায় কাজ যোগ করুন')}
              </b>
            </span>
            <ArrowRight className="h-5 w-5 text-emerald-700 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            to="/simulator"
            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300"
          >
            <span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                {t('Input Planning', 'সার পরিকল্পনা')}
              </span>
              <b className="mt-1 block text-sm text-[#142b1e]">
                {t('Estimate fertilizer doses for your crop', 'আপনার ফসলের সারের মাত্রা হিসাব করুন')}
              </b>
            </span>
            <Leaf className="h-5 w-5 text-emerald-700 transition-transform group-hover:scale-110" />
          </Link>
        </div>
      </section>
    </>
  );
}
