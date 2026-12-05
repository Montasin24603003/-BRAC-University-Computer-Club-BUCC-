import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Sprout,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  CalendarCheck2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface NavItem {
  to: string;
  en: string;
  bn: string;
  featured?: boolean;
}

export const NAV_LINKS: NavItem[] = [
  { to: '/', en: 'Home', bn: 'হোম' },
  { to: '/rice-doctor', en: 'Crop Doctor', bn: 'ফসল ডাক্তার' },
  { to: '/farm-map', en: 'Farm Map', bn: 'মাঠের মানচিত্র' },
  { to: '/calendar', en: 'Calendar', bn: 'ফসল পঞ্জিকা' },
  { to: '/simulator', en: 'Fertilizer', bn: 'সার হিসাব' },
  { to: '/alerts', en: 'Disaster Alerts', bn: 'দুর্যোগ সতর্কতা' },
  { to: '/rivers', en: 'River Watch', bn: 'নদী পর্যবেক্ষণ' },
  { to: '/crop-care', en: 'Crop Care', bn: 'ফসল পরিচর্যা' },
  { to: '/surveillance', en: 'Pest Watch', bn: 'পোকা নজরদারি' },
  { to: '/biotech', en: 'Biotech Guide', bn: 'জৈবপ্রযুক্তি' },
  { to: '/microfinance', en: 'Agri Finance', bn: 'কৃষি ঋণ' },
  { to: '/planner', en: 'My Planner', bn: 'আমার তালিকা' },
  { to: '/amar-krishi-kendro', en: 'Krishi Kendro', bn: 'আমার কৃষি কেন্দ্র', featured: true },
  { to: '/contact', en: 'Contact & Help', bn: 'যোগাযোগ ও সহায়তা' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const { lang, setLang, bn } = useLanguage();

  const primaryLinks = NAV_LINKS.slice(0, 6);
  const moreLinks = NAV_LINKS.slice(6);

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMoreOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-[1000] border-b border-emerald-950/10 bg-white/95 shadow-2xs backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#173e2a] text-lime-300 shadow-sm transition-transform group-hover:rotate-[-6deg] group-hover:scale-105">
            <Sprout className="h-5 w-5 stroke-[2.3]" />
          </div>
          <span className="leading-tight text-[#142b1e]">
            <span className="block text-[13px] font-extrabold tracking-tight sm:text-sm">
              {bn ? (
                <>
                  কৃষক <span className="text-emerald-700">বন্ধু AI</span>
                </>
              ) : (
                <>
                  Krishok<span className="text-emerald-700">Bondhu AI</span>
                </>
              )}
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold tracking-wide text-slate-500">
              {bn ? 'স্মার্ট কৃষি সহায়ক' : 'কৃষক বন্ধু AI'}
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex">
          {primaryLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#142b1e]'
                }`
              }
            >
              {bn ? l.bn : l.en}
            </NavLink>
          ))}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                moreOpen || moreLinks.some((m) => m.to === pathname)
                  ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#142b1e]'
              }`}
            >
              <span>{bn ? 'আরও সেবা' : 'More Tools'}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreOpen && (
              <div className="absolute right-0 top-full mt-2 grid w-64 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                {moreLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-950'
                          : l.featured
                          ? 'bg-[#f4f9f1] text-[#173e2a] hover:bg-emerald-50'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2">
                      {l.featured && <LayoutDashboard className="h-3.5 w-3.5 text-emerald-700" />}
                      {bn ? l.bn : l.en}
                    </span>
                    {l.featured && (
                      <span className="rounded-full bg-lime-300 px-2 py-0.5 text-[9px] font-extrabold text-[#123b27]">
                        3D
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Language Segmented Switch + Planner CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-0.5 text-[11px] font-extrabold"
          >
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`rounded-full px-2.5 py-1 transition-all ${
                lang === 'bn'
                  ? 'bg-[#173e2a] text-lime-300 shadow-xs'
                  : 'text-slate-600 hover:text-[#142b1e]'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-full px-2.5 py-1 transition-all ${
                lang === 'en'
                  ? 'bg-[#173e2a] text-lime-300 shadow-xs'
                  : 'text-slate-600 hover:text-[#142b1e]'
              }`}
            >
              EN
            </button>
          </div>

          <Link
            to="/planner"
            className="hidden items-center gap-1.5 rounded-full bg-[#173e2a] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-emerald-800 sm:inline-flex"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 text-lime-300" />
            <span>{bn ? 'মাঠের তালিকা' : 'Field Plan'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-slate-200 bg-white p-2 text-[#142b1e] transition hover:bg-slate-50 xl:hidden"
            aria-label={bn ? 'মেনু খুলুন' : 'Toggle menu'}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <nav className="max-h-[78vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 shadow-xl xl:hidden">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#173e2a] text-white'
                      : 'border border-slate-100 bg-[#f8faf7] text-slate-700 hover:bg-emerald-50'
                  }`
                }
              >
                {l.featured && <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-emerald-700" />}
                <span className="truncate">{bn ? l.bn : l.en}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
