import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Leaf, Search, ShieldCheck, Sprout } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useLanguage } from '../context/LanguageContext';

interface CareGuide {
  id: string;
  cropEn: string;
  cropBn: string;
  issueEn: string;
  issueBn: string;
  signalEn: string;
  signalBn: string;
  stepsEn: string[];
  stepsBn: string[];
  group: 'Pest' | 'Disease' | 'Nutrition' | 'Water';
}

const GUIDES: CareGuide[] = [
  {
    id: 'rice-yellow',
    cropEn: 'Rice', cropBn: 'ধান',
    issueEn: 'Yellowing leaves', issueBn: 'পাতা হলুদ হয়ে যাওয়া',
    signalEn: 'Older leaves turn pale or yellow; tillering and growth look weak.',
    signalBn: 'পুরানো পাতা ফ্যাকাশে বা হলুদ হয়ে যায়; কুশি ও বৃদ্ধি কমে যায়।',
    stepsEn: [
      'Check whether the plot is waterlogged or overly dry before assuming nitrogen deficiency.',
      'Compare across the plot — patchy yellowing can indicate zinc/sulphur deficiency or uneven levelling.',
      'Use a Leaf Colour Chart (LCC) or local DAE advice before applying extra urea.',
    ],
    stepsBn: [
      'নাইট্রোজেনের ঘাটতি ধরে নেওয়ার আগে জমিতে জলাবদ্ধতা বা পানির অভাব আছে কি না দেখুন।',
      'ছোপ ছোপ হলুদ হলে দস্তা বা গন্ধকের ঘাটতি কিংবা অসম জমি হতে পারে।',
      'অতিরিক্ত ইউরিয়া দেওয়ার আগে লিফ কালার চার্ট (LCC) বা কৃষি কর্মকর্তার পরামর্শ নিন।',
    ],
    group: 'Nutrition',
  },
  {
    id: 'rice-leaffolder',
    cropEn: 'Rice', cropBn: 'ধান',
    issueEn: 'Leaf folder & stem borer', issueBn: 'পাতা মোড়ানো ও মাজরা পোকা',
    signalEn: 'Folded leaves with white scraped streaks, or dead central shoots (deadheart).',
    signalBn: 'পাতা লম্বালম্বি মুড়িয়ে সাদা দাগ পড়ে অথবা মাঝখানের ডিগ মরে যায় (মরা ডিগ)।',
    stepsEn: [
      'Place bamboo/branch perches in the field to invite insect-eating birds.',
      'Protect spiders and beneficial predators — avoid calendar spraying during early growth.',
      'Consult your local agriculture officer if damage crosses threshold levels.',
    ],
    stepsBn: [
      'ক্ষেতের মাঝে ডাল পুঁতে পাখি বসার ব্যবস্থা করুন যাতে ক্ষতিকর পোকা খেতে পারে।',
      'উপকারী পোকা ও মাকড়সা রক্ষায় শুরুর দিকে অপ্রয়োজনীয় কীটনাশক স্প্রে করবেন না।',
      'আক্রমণ বেশি হলে স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন।',
    ],
    group: 'Pest',
  },
  {
    id: 'rice-sheath',
    cropEn: 'Rice', cropBn: 'ধান',
    issueEn: 'Sheath blight & blast risk', issueBn: 'খোলপোড়া ও ব্লাস্ট রোগের লক্ষণ',
    signalEn: 'Oval grey-green spots near the waterline or spindle-shaped spots on leaves.',
    signalBn: 'পানির উপরিভাগে খোলের গায়ে ধূসর-সবুজ দাগ অথবা পাতায় চোখের মতো দাগ।',
    stepsEn: [
      'Inspect dense, shaded, high-nitrogen parts of the plot first.',
      'Alternate wetting and drying (AWD) helps lower canopy humidity for sheath blight.',
      'Confirm the exact disease locally before applying any fungicide.',
    ],
    stepsBn: [
      'ঘন ও ছায়াযুক্ত অংশে আগে পরীক্ষা করুন এবং অতিরিক্ত ইউরিয়া প্রয়োগ এড়িয়ে চলুন।',
      'খোলপোড়া কমাতে পর্যায়ক্রমে পানি শুকানো ও ভেজানো (AWD) পদ্ধতি অনুসরণ করুন।',
      'ছত্রাকনাশক ব্যবহারের আগে রোগটি নিশ্চিত হতে কৃষি অফিসে যোগাযোগ করুন।',
    ],
    group: 'Disease',
  },
  {
    id: 'potato-blight',
    cropEn: 'Potato', cropBn: 'আলু',
    issueEn: 'Late blight in foggy weather', issueBn: 'কুয়াশায় আলুর নাবি ধ্বসা (মড়ক)',
    signalEn: 'Water-soaked dark brown patches on leaves that spread rapidly in cool, misty weather.',
    signalBn: 'ঠান্ডা ও কুয়াশাচ্ছন্ন আবহাওয়ায় পাতায় কালচে ভেজা দাগ দ্রুত ছড়িয়ে পড়ে।',
    stepsEn: [
      'Check lower leaves and leaf undersides every morning during foggy spells.',
      'Earth up rows properly so tubers stay covered and protected.',
      'Seek immediate local extension advice; use only registered products following label safety.',
    ],
    stepsBn: [
      'ঘন কুয়াশার সময় প্রতিদিন সকালে নিচের পাতা ও পাতার উল্টো পিঠ পরীক্ষা করুন।',
      'আলুর সারিতে সঠিকভাবে মাটি তুলে দিন যেন কন্দ ঢেকে থাকে।',
      'লক্ষণ দেখা মাত্রই দ্রুত স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন।',
    ],
    group: 'Disease',
  },
  {
    id: 'maize-faw',
    cropEn: 'Maize', cropBn: 'ভুট্টা',
    issueEn: 'Fall armyworm scouting', issueBn: 'ভুট্টার ফল আর্মিওয়ার্ম পোকা',
    signalEn: 'Window-pane feeding or ragged holes in young whorls with sawdust-like frass.',
    signalBn: 'কচি পাতার মোচায় ছিদ্র ও করাতের গুঁড়ার মতো মল দেখা যায়।',
    stepsEn: [
      'Scout whorls twice a week during the first 40 days after emergence.',
      'Crush egg masses by hand on small plots and use pheromone traps to monitor moths.',
      'Follow approved IPM bio-pesticide or localized whorl treatment advice.',
    ],
    stepsBn: [
      'চারা গজানোর প্রথম ৪০ দিন সপ্তাহে অন্তত দুইবার গাছের মোচা পরীক্ষা করুন।',
      'ডিমের গাদা হাত দিয়ে নষ্ট করুন এবং ফেরোমন ফাঁদ ব্যবহার করুন।',
      'অনুমোদিত জৈব বালাইনাশক ও সমন্বিত দমন ব্যবস্থাপনা অনুসরণ করুন।',
    ],
    group: 'Pest',
  },
  {
    id: 'jute-water',
    cropEn: 'Jute & Vegetables', cropBn: 'পাট ও সবজি',
    issueEn: 'Waterlogging & drainage stress', issueBn: 'জলাবদ্ধতা ও পানি নিষ্কাশন সমস্যা',
    signalEn: 'Sudden wilting after heavy rain, yellowing lower leaves, or stunted roots.',
    signalBn: 'ভারী বৃষ্টির পর গাছ নেতিয়ে পড়া, নিচের পাতা হলুদ হওয়া বা শিকড় পচা।',
    stepsEn: [
      'Open perimeter drains immediately after intense downpours.',
      'Grow vegetables on raised beds (15–20 cm high) with mulch.',
      'Wait until surface water drains before top-dressing fertilizer.',
    ],
    stepsBn: [
      'ভারী বৃষ্টির পরপরই ক্ষেতের নালা পরিষ্কার করে অতিরিক্ত পানি বের করে দিন।',
      'সবজি চাষের জন্য ১৫–২০ সেমি উঁচু বেড ও মালচিং ব্যবহার করুন।',
      'জমানো পানি না নামা পর্যন্ত সার উপরি প্রয়োগ করবেন না।',
    ],
    group: 'Water',
  },
  {
    id: 'salinity-heat',
    cropEn: 'Coastal & Barind Crops', cropBn: 'উপকূলীয় ও বরেন্দ্র অঞ্চলের ফসল',
    issueEn: 'Salinity & heat-wave stress', issueBn: 'লবণাক্ততা ও তাপপ্রবাহের চাপ',
    signalEn: 'White salt crust on dry soil, leaf-tip burn, or poor grain set during >36°C heat.',
    signalBn: 'শুকনো মাটিতে সাদা লবণের স্তর, পাতার আগা পোড়া বা তীব্র গরমে চিটা হওয়া।',
    stepsEn: [
      'Keep 3–5 cm standing water in rice plots during flowering if a heat wave is forecast.',
      'Use mulch and stored freshwater pond irrigation on coastal vegetable dykes.',
      'Choose salt-tolerant (BRRI dhan67/97) or drought-tolerant varieties for the next season.',
    ],
    stepsBn: [
      'তাপপ্রবাহের পূর্বাভাস থাকলে ধানের ফুল আসার সময় জমিতে ৩–৫ সেমি পানি ধরে রাখুন।',
      'উপকূলে মালচিং ব্যবহার করুন এবং পুকুরে সংরক্ষিত বৃষ্টির পানিতে সেচ দিন।',
      'পরবর্তী মৌসুমে লবণাক্ততা বা খরা-সহিষ্ণু জাত নির্বাচন করুন।',
    ],
    group: 'Water',
  },
];

const GROUPS: Array<{ id: 'All' | CareGuide['group']; en: string; bn: string }> = [
  { id: 'All', en: 'All topics', bn: 'সব বিষয়' },
  { id: 'Pest', en: 'Pest', bn: 'পোকা' },
  { id: 'Disease', en: 'Disease', bn: 'রোগ' },
  { id: 'Nutrition', en: 'Nutrition', bn: 'পুষ্টি' },
  { id: 'Water', en: 'Water & Climate', bn: 'পানি ও জলবায়ু' },
];

export function CropCarePage() {
  const { bn, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'All' | CareGuide['group']>('All');
  const [open, setOpen] = useState<string | null>(GUIDES[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter(
      (g) =>
        (group === 'All' || g.group === group) &&
        (!q ||
          `${g.cropEn} ${g.cropBn} ${g.issueEn} ${g.issueBn} ${g.signalEn} ${g.signalBn}`
            .toLowerCase()
            .includes(q))
    );
  }, [group, query]);

  return (
    <>
      <PageHeader
        crumb={t('Crop Care', 'ফসল পরিচর্যা')}
        eyebrow={t('Field Scouting Guide', 'মাঠ পর্যবেক্ষণ গাইড')}
        title={t('Notice early. Care wisely.', 'আগে চিনুন, সঠিকভাবে পরিচর্যা করুন')}
        subtitle={t(
          'A practical field scouting guide for common pests, diseases, nutrient deficiencies, salinity, and water stress in Bangladesh.',
          'বাংলাদেশের ফসলে সাধারণ পোকা, রোগ, পুষ্টি ঘাটতি, জলাবদ্ধতা ও লবণাক্ততা মোকাবিলার ব্যবহারিক নির্দেশিকা।'
        )}
        image="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[.68fr_1.32fr]">
          <aside className="h-fit rounded-2xl bg-[#123b27] p-5 text-white sm:p-6">
            <BookOpen className="h-5 w-5 text-lime-300" />
            <h2 className="mt-4 text-xl font-extrabold">
              {t('Scout before you act', 'ব্যবস্থা নেওয়ার আগে মাঠ দেখুন')}
            </h2>
            <p className="mt-2 text-sm leading-6 text-emerald-50/75">
              {t(
                'Walk across both edges and middle of the plot, compare healthy and affected plants, and note recent rain or fertilizer work.',
                'ক্ষেতের চারপাশ ও মাঝখান ঘুরে দেখুন, সুস্থ ও আক্রান্ত গাছ তুলনা করুন এবং সাম্প্রতিক বৃষ্টি বা সার প্রয়োগের কথা খেয়াল রাখুন।'
              )}
            </p>
            <div className="mt-5 space-y-3">
              {(bn
                ? [
                    'একটি গাছ নয়, অন্তত ৫–১০টি গাছ পরীক্ষা করুন',
                    'পাতার উপরে, নিচে এবং গাছের গোড়া দেখুন',
                    'প্রয়োজনে ছবি তুলে ফসল ডাক্তার বা কৃষি অফিসে দেখান',
                  ]
                : [
                    'Inspect 5–10 plants across the plot, not just one',
                    'Check leaf tops, undersides, and the stem base',
                    'Save photos in Crop Doctor or consult DAE (16123)',
                  ]
              ).map((tip, i) => (
                <div key={tip} className="flex gap-3 rounded-xl border border-white/10 bg-white/[.05] p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-lime-300/15 text-[10px] font-extrabold text-lime-200">
                    0{i + 1}
                  </span>
                  <span className="text-xs leading-5 text-emerald-50/90">{tip}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex gap-2 rounded-xl bg-amber-300/10 p-3 text-[11px] leading-5 text-amber-100">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {t(
                  'General scouting guidance only. Confirm diagnoses with your local DAE officer and always follow approved label safety.',
                  'এটি সাধারণ পর্যবেক্ষণ নির্দেশিকা। যেকোনো বালাইনাশক ব্যবহারের আগে স্থানীয় কৃষি কর্মকর্তার পরামর্শ ও লেবেলের নিয়ম মেনে চলুন।'
                )}
              </span>
            </div>
          </aside>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('Search crop or symptom…', 'ফসল বা লক্ষণ লিখে খুঁজুন…')}
                  className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroup(g.id)}
                    className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                      group === g.id
                        ? 'bg-[#173e2a] text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {bn ? g.bn : g.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {filtered.map((g) => {
                const isOpen = open === g.id;
                const groupLabel = GROUPS.find((x) => x.id === g.group);
                return (
                  <article key={g.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : g.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Sprout className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <b className="text-sm text-[#142b1e]">{bn ? g.issueBn : g.issueEn}</b>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {bn ? g.cropBn : g.cropEn}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {bn ? groupLabel?.bn : groupLabel?.en}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs text-slate-500">
                          {bn ? g.signalBn : g.signalEn}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-100 bg-[#fcfdfb] px-5 py-4 sm:pl-[4.5rem]">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          {t('Recommended field steps', 'প্রাথমিক করণীয়')}
                        </p>
                        <ol className="mt-2 space-y-2">
                          {(bn ? g.stepsBn : g.stepsEn).map((s, i) => (
                            <li key={s} className="flex gap-2 text-xs leading-5 text-slate-700">
                              <span className="font-bold text-emerald-700">{i + 1}.</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </article>
                );
              })}

              {!filtered.length && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Leaf className="mx-auto h-6 w-6 text-emerald-700" />
                  <p className="mt-3 text-sm font-bold text-slate-700">
                    {t('No guide matched that search', 'এই অনুসন্ধানে কোনো গাইড পাওয়া যায়নি')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
