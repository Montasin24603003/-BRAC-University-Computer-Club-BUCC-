import React, { useEffect, useState } from 'react';
import { Database, Globe, Sprout, CloudSun, Map, Home, LayoutDashboard } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';

export type PageId = 'home' | 'farmer-tools' | 'soil-crop' | 'weather-season' | 'map-3d';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onOpenApiModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  lang,
  onChangeLang,
  onOpenApiModal,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: { id: PageId; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: lang === 'bn' ? 'শুরু' : 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'farmer-tools', label: lang === 'bn' ? 'কৃষি কেন্দ্র' : 'Farm Desk', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'soil-crop', label: t.nav.soilCrop, icon: <Sprout className="w-3.5 h-3.5" /> },
    { id: 'weather-season', label: t.nav.weatherSeason, icon: <CloudSun className="w-3.5 h-3.5" /> },
    { id: 'map-3d', label: t.nav.map3d, icon: <Map className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto max-w-5xl rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 transition-all duration-500 ${
          scrolled
            ? 'liquid-glass-nav-scrolled'
            : 'liquid-glass-nav bg-white/85 border-[#E6EAE2]/80 shadow-none'
        }`}
      >
        {/* Brand Badge (krishok-banner.png) */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 group cursor-pointer shrink-0"
          aria-label="কৃষক বন্ধু হোম"
        >
          <img
            src="/assets/krishok-banner.png"
            alt="কৃষক বন্ধু"
            className="h-10 w-10 rounded-full object-cover border border-[#DCE5D0] shadow-xs group-hover:scale-105 transition-transform"
          />
        </button>

        {/* Multi-Page Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 text-[13px] font-medium">
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full transition cursor-pointer ${
                  active
                    ? 'bg-[#485C11] text-white shadow-sm'
                    : 'text-[#141A13]/80 hover:text-[#485C11] hover:bg-[#F3F6EE]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Nav */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer shrink-0 ${
                  active ? 'bg-[#485C11] text-white' : 'text-[#3A4336]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Language Switch Tab + API Button */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center rounded-full p-0.5 bg-[#EFF3EA] border border-[#DCE4D2]"
            role="tablist"
            aria-label="Language switch"
          >
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'bn'}
              onClick={() => onChangeLang('bn')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                lang === 'bn'
                  ? 'bg-[#485C11] text-white shadow-xs'
                  : 'text-[#3A4336] hover:text-[#141A13]'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'en'}
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer flex items-center gap-1 ${
                lang === 'en'
                  ? 'bg-[#485C11] text-white shadow-xs'
                  : 'text-[#3A4336] hover:text-[#141A13]'
              }`}
            >
              <Globe className="w-3 h-3" />
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenApiModal}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#485C11] liquid-glass-pill hover:bg-white transition cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{t.nav.apiSource}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
