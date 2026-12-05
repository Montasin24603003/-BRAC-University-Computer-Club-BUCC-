import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Sprout, Menu, X, Globe, ChevronDown, LayoutDashboard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/rice-doctor', label: 'Rice Doctor' },
  { to: '/farm-map', label: 'Farm Map' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/crop-care', label: 'Crop Care' },
  { to: '/rivers', label: 'Rivers' },
  { to: '/simulator', label: 'Fertilizer' },
  { to: '/biotech', label: 'Biotech' },
  { to: '/microfinance', label: 'Finance' },
  { to: '/planner', label: 'Planner' },
  { to: '/contact', label: 'Contact' },
  { to: '/amar-krishi-kendro', label: 'আমার কৃষি কেন্দ্র' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { lang, toggleLang } = useLanguage();
  const mainLinks = NAV_LINKS.slice(0, 4);
  const moreLinks = NAV_LINKS.slice(4);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-[1000] border-b border-emerald-950/5 bg-[#fbfdf9]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#173e2a] text-lime-300 transition-transform group-hover:rotate-[-6deg] group-hover:scale-105">
            <Sprout className="h-5 w-5 stroke-[2.3]" />
          </div>
          <span className="leading-tight text-[#142b1e]">
            <span className="block text-[13px] font-extrabold tracking-tight sm:text-sm">Krishok<span className="text-emerald-700">Bondhu</span> <span className="text-emerald-700">AI</span></span>
            <span className="mt-0.5 block text-[9px] font-semibold tracking-wide text-slate-500">কৃষক বন্ধু AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-3 text-[10px] font-semibold tracking-wide xl:flex 2xl:gap-4 2xl:text-[11px]">
          {mainLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `relative py-1 transition-colors ${
                  isActive
                    ? 'text-emerald-800 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:rounded after:bg-lime-400'
                    : 'text-slate-500 hover:text-[#141A17]'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 py-2 text-slate-500 hover:text-[#141A17]">{lang === 'bn' ? 'আরও' : 'More'} <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" /></summary>
            <div className="absolute right-0 top-full mt-2 grid min-w-52 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              {moreLinks.map((l) => <NavLink key={l.to} to={l.to} className={({isActive}) => `rounded-xl px-3 py-2.5 text-xs font-semibold ${isActive ? 'bg-emerald-100 text-emerald-900' : 'text-slate-600 hover:bg-slate-50'}`}>{l.to === '/amar-krishi-kendro' && <LayoutDashboard className="mr-2 inline h-3.5 w-3.5"/>}{l.label}</NavLink>)}
            </div>
          </details>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language between English and Bangla"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#142b1e] transition hover:border-emerald-600"
          >
            <Globe className="h-3 w-3 text-emerald-700" />
            <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>
          <Link
            to="/planner"
            className="hidden rounded-full bg-[#173e2a] px-4 py-2 text-[10px] font-bold text-white transition-all hover:bg-emerald-800 sm:inline-block"
          >
            {lang === 'bn' ? 'আমার পরিকল্পনা' : 'My field plan'}
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-[#142b1e] xl:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-[#fbfdf9] px-4 py-3 xl:hidden">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2.5 text-sm font-semibold ${
                  isActive ? 'bg-emerald-100 text-[#142b1e]' : 'text-slate-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
