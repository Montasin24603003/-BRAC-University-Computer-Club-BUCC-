import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowRight, CalendarDays, CloudSun, Dna, Droplets, FlaskConical, Landmark, Map, Sparkles, Sprout, Waves } from 'lucide-react';
import { HeroSplit } from '../components/HeroSplit';
import { Crop3DViewer } from '../components/Crop3DViewer';
import { useLanguage } from '../context/LanguageContext';
import { CROP_GUIDELINES, type CropId } from '../friendProject/data/agricultureData';

const TOOLS = [
  { to: '/rice-doctor', icon: Sprout, number: '01', title: 'Rice Doctor', desc: 'Capture up to five field photos and add district, crop stage and symptoms to a report.', color: 'bg-emerald-100 text-emerald-700' },
  { to: '/farm-map', icon: Map, number: '02', title: 'Know your field', desc: 'Check local weather, soil moisture and crop suitability on a Bangladesh map.', color: 'bg-sky-100 text-sky-700' },
  { to: '/calendar', icon: CalendarDays, number: '03', title: 'Plan the season', desc: 'See what to sow, grow and prepare for each month and growing season.', color: 'bg-amber-100 text-amber-700' },
  { to: '/simulator', icon: FlaskConical, number: '04', title: 'Plan farm inputs', desc: 'Estimate fertilizer needs, potential yield and costs for your plot.', color: 'bg-violet-100 text-violet-700' },
];

const QUICK_LINKS = [
  { to: '/crop-care', icon: Sprout, title: 'Crop care guide', desc: 'Explore common crop problems and prevention tips.' },
  { to: '/biotech', icon: Dna, title: 'Crop & animal biotech', desc: 'Learn genetics, breeding, biosafety and Bangladesh rules.' },
  { to: '/microfinance', icon: Landmark, title: 'Microfinance support', desc: 'Prepare a simple budget and explore local agri loans.' },
  { to: '/rivers', icon: Waves, title: 'River watch', desc: 'View river gauges and waterway routes.' },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTH_CROPS: Record<number, string[]> = {
  0: ['Boro rice care', 'Potato harvest', 'Wheat & mustard'], 1: ['Boro field care', 'Maize', 'Winter vegetables'],
  2: ['Boro harvest prep', 'Jute sowing', 'Aus rice'], 3: ['Haor Boro harvest', 'Jute', 'Aus rice'],
  4: ['Aman seedbeds', 'Aus rice', 'Jute'], 5: ['Aman transplanting', 'Aus rice', 'Jute harvest'],
  6: ['Aman transplanting', 'Drainage checks', 'Vegetable nursery'], 7: ['Aman field care', 'Drainage checks', 'Seed saving'],
  8: ['Aman field care', 'Rabi land prep', 'Potato seed'], 9: ['Aman harvest prep', 'Mustard sowing', 'Winter vegetables'],
  10: ['Aman harvest', 'Boro seedbeds', 'Wheat & potato'], 11: ['Boro transplanting', 'Potato', 'Mustard & wheat'],
};

export function HomePage() {
  const monthIndex = new Date().getMonth();
  const [doctorCrop, setDoctorCrop] = useState<CropId>('boro-rice');
  const cropInfo = CROP_GUIDELINES[doctorCrop];
  return <>
    <HeroSplit />
    <section className="relative z-10 mx-auto -mt-7 max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-emerald-950/[0.07] sm:grid-cols-[1.15fr_2fr]">
        <div className="flex items-center gap-4 bg-[#eff8ee] p-5 sm:p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm"><CalendarDays className="h-5 w-5"/></span><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-800">Your month in the field</p><h2 className="mt-1 text-lg font-extrabold text-[#142b1e]">{MONTHS[monthIndex]} growing notes</h2></div></div>
        <div className="flex flex-wrap items-center gap-2.5 p-5 sm:p-6">{MONTH_CROPS[monthIndex].map((crop, i) => <span key={crop} className={`rounded-full px-3 py-2 text-[11px] font-bold ${i === 0 ? 'bg-[#163e2a] text-white' : 'bg-slate-100 text-slate-700'}`}>{crop}</span>)}<Link to="/calendar" className="ml-auto inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 hover:text-emerald-600">Full calendar <ArrowRight className="h-3.5 w-3.5"/></Link></div>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
      <div className="grid gap-6 rounded-3xl border border-emerald-900/10 bg-[#f3f8ef] p-5 sm:p-8 lg:grid-cols-[.85fr_1.15fr]">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">Crop Doctor · ফসল ডাক্তার</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">Find the right crop and planting window</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Choose a crop to see its season, planting window, harvest timing, and a practical field tip.</p>
          <label className="mt-4 block text-xs font-bold text-slate-700">Select crop<select value={doctorCrop} onChange={(event) => setDoctorCrop(event.target.value as CropId)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm">{Object.values(CROP_GUIDELINES).map((item) => <option key={item.id} value={item.id}>{item.emoji} {item.name.en}</option>)}</select></label>
          <Link to={`/rice-doctor?crop=${doctorCrop}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-bold text-white hover:bg-emerald-800">Open Rice Doctor <ArrowRight className="h-4 w-4"/></Link>
        </div>
        <div className="rounded-2xl border border-white bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3"><span className="text-4xl">{cropInfo.emoji}</span><div><h3 className="text-xl font-extrabold text-[#142b1e]">{cropInfo.name.en}</h3><p className="mt-1 text-xs font-semibold text-emerald-800">{cropInfo.season.en}</p></div></div>
          <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="block text-[10px] text-slate-500">Planting window</span><b className="mt-1 block text-sm">{cropInfo.plantingWindow.en}</b></div><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="block text-[10px] text-slate-500">Harvest time</span><b className="mt-1 block text-sm">{cropInfo.harvestWindow.en}</b></div></div>
          <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-950">{cropInfo.weatherImpact.adaptation.en}</p>
          <p className="mt-2 text-[10px] text-slate-500">General guidance only. Local conditions vary; confirm major decisions with your agriculture extension officer.</p>
        </div>
      </div>
    </section>

    <section className="kb-reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">A helpful hand, all season</p><h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight text-[#142b1e] sm:text-4xl">Good farming decisions start with good information.</h2></div><p className="max-w-sm text-sm leading-6 text-slate-500">From field conditions to fertilizer planning, find useful tools for the next decision in front of you.</p></div>
      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{TOOLS.map(({to,icon:Icon,number,title,desc,color}) => <Link key={to} to={to} className="group rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/[0.06]"><div className="flex items-center justify-between"><span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${color}`}><Icon className="h-5 w-5"/></span><span className="text-[10px] font-bold tracking-widest text-slate-300">{number}</span></div><h3 className="mt-5 text-base font-extrabold text-[#142b1e]">{title}</h3><p className="mt-2 min-h-[48px] text-xs leading-5 text-slate-500">{desc}</p><span className="mt-4 inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800">Open tool <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"/></span></Link>)}</div>
    </section>

    <section className="overflow-hidden bg-[#f3f7f1]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
        <div><span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800"><Sparkles className="h-3.5 w-3.5"/> Built around your farm</span><h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#142b1e] sm:text-4xl">Small steps today.<br/><span className="text-emerald-700">A stronger harvest tomorrow.</span></h2><p className="mt-4 max-w-lg text-sm leading-6 text-slate-600">KrishokBondhu brings weather, crop guidance and planning tools together, so you can spend less time searching and more time looking after your land.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/planner" className="inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-800">Start a field plan <ArrowRight className="h-4 w-4"/></Link><Link to="/crop-care" className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 px-5 py-3 text-xs font-bold text-[#173e2a] hover:bg-white">Browse crop care</Link></div></div>
        <div className="relative min-h-[330px] sm:min-h-[390px]"><div className="absolute inset-4 rounded-[2rem] bg-[#173e2a]"/><img src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=85" alt="Healthy rice plants growing in a farm field" className="absolute inset-0 h-full w-full rounded-[2rem] object-cover shadow-xl"/><div className="kb-glass-card absolute -bottom-3 left-2 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur sm:-left-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><Droplets className="h-5 w-5"/></span><span><b className="block text-xs text-[#142b1e]">Weather. Water. Timing.</b><span className="mt-1 block text-[10px] text-slate-500">A clearer view of the season ahead.</span></span></div><div className="kb-glass-card kb-float-delay absolute -right-1 top-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 p-3 shadow-xl backdrop-blur sm:-right-4 sm:top-10"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><CloudSun className="h-4 w-4"/></span><span className="text-[10px] font-extrabold text-[#142b1e]">Made for Bangladesh</span></div></div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">
            3D Crop Visualizer
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">
            Explore 9 Bangladesh crops in 3D across growth stages
          </h2>
        </div>
        <span className="text-xs text-slate-500">
          Rotate each model, compare four growth stages, and inspect roots, flowers, fruit, and harvest structures.
        </span>
      </div>
      <Crop3DViewer defaultCrop="rice" />
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">More ways to plan</p><h2 className="mt-2 text-2xl font-extrabold text-[#142b1e] sm:text-3xl">Your farm companion</h2></div><span className="hidden text-xs text-slate-500 sm:block">Tools for the work between seasons, too.</span></div><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{QUICK_LINKS.map(({to,icon:Icon,title,desc})=><Link key={to} to={to} className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/50"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Icon className="h-5 w-5"/></span><span className="min-w-0 flex-1"><b className="block text-sm text-[#142b1e]">{title}</b><span className="mt-1 block text-[11px] leading-5 text-slate-500">{desc}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700"/></Link>)}</div></section>
    <div className="h-10"/>
  </>;
}
