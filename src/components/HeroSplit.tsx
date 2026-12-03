import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, CloudSun, Droplets, MapPin, Sprout, Waves } from 'lucide-react';

export function HeroSplit() {
  return (
    <section className="kb-hero relative isolate overflow-hidden bg-[#0c251a] text-white">
      <div className="kb-hero-orb kb-orb-one" aria-hidden="true" />
      <div className="kb-hero-orb kb-orb-two" aria-hidden="true" />
      <div className="relative mx-auto grid min-h-[680px] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:py-20">
        <div className="kb-enter relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-100 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-300 opacity-70"/><span className="relative inline-flex h-2 w-2 rounded-full bg-lime-300"/></span>
            কৃষকের পাশে · AI-powered farm companion
          </div>
          <h1 className="mt-6 text-[2.8rem] font-extrabold leading-[1.03] tracking-[-0.045em] sm:text-6xl lg:text-[4.4rem]">
            A better season
            <span className="kb-gradient-text mt-1 block">starts with a</span>
            <span className="mt-1 block">closer look.</span>
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-emerald-50/75 sm:text-base">
            Meet <strong className="font-bold text-white">KrishokBondhu AI</strong> — কৃষক বন্ধু AI. Helpful field insights for Bangladesh, from choosing a crop to watching the weather over your land.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/rice-doctor" className="group inline-flex items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-xs font-extrabold text-[#10241a] shadow-lg shadow-lime-950/20 transition hover:-translate-y-0.5 hover:bg-lime-200">
              Photo-check a rice crop <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/surveillance" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10">
              See rice pest reports
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[11px] text-emerald-50/65">
            <span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-lime-300"/> All 8 divisions</span>
            <span className="inline-flex items-center gap-2"><CloudSun className="h-3.5 w-3.5 text-lime-300"/> Weather-aware planning</span>
            <span className="inline-flex items-center gap-2"><Sprout className="h-3.5 w-3.5 text-lime-300"/> Made for local crops</span>
          </div>
        </div>

        <div className="kb-hero-visual relative mx-auto w-full max-w-[570px] lg:ml-auto">
          <div className="kb-image-halo absolute -inset-5 rounded-[2.4rem] bg-emerald-300/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#173b29] p-2 shadow-2xl shadow-black/35">
            <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1300&q=88" alt="Green agricultural fields in Bangladesh at sunrise" className="h-[400px] w-full rounded-[1.55rem] object-cover sm:h-[490px]" />
            <div className="absolute inset-2 rounded-[1.55rem] bg-gradient-to-t from-[#081c13]/75 via-transparent to-[#081c13]/5" />
            <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between gap-4">
              <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-lime-200">Rooted in Bangladesh</p><p className="mt-1 text-xl font-bold">Every field has a story.</p></div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur"><ArrowDown className="h-4 w-4"/></div>
            </div>
          </div>

          <div className="kb-float-card absolute -left-3 top-10 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-3 text-[#153223] shadow-xl shadow-black/15 sm:-left-9 sm:top-16">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><CloudSun className="h-5 w-5"/></span>
            <span><span className="block text-[9px] font-bold uppercase tracking-widest text-slate-500">Field weather</span><span className="mt-0.5 block text-sm font-extrabold">A little more insight</span></span>
          </div>
          <div className="kb-float-card kb-float-delay absolute -right-2 bottom-24 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-3 text-[#153223] shadow-xl shadow-black/15 sm:-right-8 sm:bottom-32">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><Droplets className="h-5 w-5"/></span>
            <span><span className="block text-[9px] font-bold uppercase tracking-widest text-slate-500">Water planning</span><span className="mt-0.5 block text-sm font-extrabold">Use every drop wisely</span></span>
          </div>
          <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 rounded-2xl border border-white/15 bg-[#0c251a]/75 p-3 text-white shadow-lg backdrop-blur-md sm:block">
            <Waves className="h-5 w-5 text-lime-300"/><span className="mt-2 block text-[9px] font-bold uppercase tracking-wider">Land · water · season</span>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white/5 to-transparent"/>
    </section>
  );
}
