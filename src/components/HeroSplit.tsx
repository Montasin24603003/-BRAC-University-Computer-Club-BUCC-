import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, CloudSun, Droplets, MapPin, Sprout, Waves } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function HeroSplit() {
  const { bn, t } = useLanguage();
  return (
    <section className="kb-hero relative isolate overflow-hidden bg-[#0c251a] text-white">
      <div className="kb-hero-orb kb-orb-one" aria-hidden="true" />
      <div className="kb-hero-orb kb-orb-two" aria-hidden="true" />
      <div className="relative mx-auto grid min-h-[600px] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.04fr_.96fr] lg:px-8 lg:py-16">
        <div className="kb-enter relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-100 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-300 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-300" />
            </span>
            {t('কৃষকের পাশে · AI-powered farm companion', 'কৃষকের পাশে · স্মার্ট কৃষি ও আবহাওয়া সহায়ক')}
          </div>

          {bn ? (
            <h1 className="mt-5 text-[2.4rem] font-extrabold leading-[1.14] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              সঠিক তথ্যে শুরু হোক
              <span className="kb-gradient-text mt-1 block">আগামী মৌসুমের</span>
              <span className="mt-1 block">সফল চাষাবাদ।</span>
            </h1>
          ) : (
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-6xl lg:text-[4.1rem]">
              A better season
              <span className="kb-gradient-text mt-1 block">starts with a</span>
              <span className="mt-1 block">closer look.</span>
            </h1>
          )}

          <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50/80 sm:text-base">
            {t(
              'Meet KrishokBondhu AI — কৃষক বন্ধু AI. Practical field insights for Bangladesh, from crop diagnostics and live soil/weather maps to river alerts and fertilizer planning.',
              'পরিচিত হোন কৃষক বন্ধু AI-এর সাথে। ফসলের রোগ শনাক্তকরণ, লাইভ আবহাওয়া ও মাটির মানচিত্র, নদীর প্রবাহ, সার হিসাব এবং মৌসুমি পরিকল্পনার নির্ভরযোগ্য কৃষি সহায়ক।'
            )}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/farm-map"
              className="group inline-flex items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-xs font-extrabold text-[#10241a] shadow-lg shadow-lime-950/20 transition hover:-translate-y-0.5 hover:bg-lime-200"
            >
              <span>{t('Explore Bangladesh Farm Map', 'মাঠের মানচিত্র দেখুন')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/rice-doctor"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-5 py-3 text-xs font-bold text-white transition hover:bg-white/15"
            >
              {t('Open Crop Doctor', 'ফসল ডাক্তার খুলুন')}
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs text-emerald-50/75">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-lime-300" />
              {t('All 8 divisions · 64 districts', '৮টি বিভাগ · ৬৪টি জেলা')}
            </span>
            <span className="inline-flex items-center gap-2">
              <CloudSun className="h-3.5 w-3.5 text-lime-300" />
              {t('Live weather & SoilGrids', 'লাইভ আবহাওয়া ও মাটির তথ্য')}
            </span>
            <span className="inline-flex items-center gap-2">
              <Sprout className="h-3.5 w-3.5 text-lime-300" />
              {t('বাংলা & English support', 'সম্পূর্ণ বাংলা ও ইংরেজি')}
            </span>
          </div>
        </div>

        <div className="kb-hero-visual relative mx-auto w-full max-w-[540px] lg:ml-auto">
          <div className="kb-image-halo absolute -inset-5 rounded-[2.4rem] bg-emerald-300/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#173b29] p-2 shadow-2xl shadow-black/35">
            <img
              src="/assets/hero-banner.jpg"
              alt={t('Rice and mustard fields in rural Bangladesh', 'বাংলাদেশের সবুজ ফসলের মাঠ')}
              className="h-[360px] w-full rounded-[1.55rem] object-cover sm:h-[440px]"
            />
            <div className="absolute inset-2 rounded-[1.55rem] bg-gradient-to-t from-[#081c13]/80 via-transparent to-[#081c13]/5" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-lime-200">
                  {t('Rooted in Bangladesh', 'বাংলাদেশের কৃষির জন্য')}
                </p>
                <p className="mt-1 text-lg font-bold sm:text-xl">
                  {t('Every field has a story.', 'প্রতিটি মাঠের জন্য সঠিক তথ্য।')}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('quick-tour')?.scrollIntoView({ behavior: 'smooth' })
                }
                aria-label={t('Scroll to feature slider', 'ফিচার স্লাইডারে যান')}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur transition hover:bg-white/20"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="kb-float-card absolute -left-2 top-8 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-2.5 text-[#153223] shadow-xl shadow-black/15 sm:-left-7 sm:top-14">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <CloudSun className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-500">
                {t('Field weather', 'মাঠের আবহাওয়া')}
              </span>
              <span className="mt-0.5 block text-xs font-extrabold sm:text-sm">
                {t('7-day local forecast', '৭ দিনের পূর্বাভাস')}
              </span>
            </span>
          </div>

          <div className="kb-float-card kb-float-delay absolute -right-2 bottom-20 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-2.5 text-[#153223] shadow-xl shadow-black/15 sm:-right-6 sm:bottom-28">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Droplets className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-500">
                {t('Water & Rivers', 'সেচ ও নদী')}
              </span>
              <span className="mt-0.5 block text-xs font-extrabold sm:text-sm">
                {t('Smart AWD & flood watch', 'সেচ ও বন্যা সতর্কতা')}
              </span>
            </span>
          </div>

          <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 rounded-2xl border border-white/15 bg-[#0c251a]/75 p-3 text-white shadow-lg backdrop-blur-md sm:block">
            <Waves className="h-5 w-5 text-lime-300" />
            <span className="mt-2 block text-[9px] font-bold uppercase tracking-wider">
              {t('Land · water · season', 'মাটি · পানি · মৌসুম')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
