import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Map as MapIcon,
  Pause,
  Play,
  RefreshCw,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { Navbar, type PageId } from './components/Navbar';
import { Footer } from './components/Footer';
import { ApiConfigModal } from './components/ApiConfigModal';
import { BangladeshMap3D, type ClimateMetricKey } from './components/BangladeshMap3D';
import { SoilCropPage } from './components/SoilCropPage';
import { WeatherSeasonPage } from './components/WeatherSeasonPage';
import { FarmerToolsPage } from './components/FarmerToolsPage';
import { CLIMATE_API_CONFIG } from './config/apiConfig';
import { TRANSLATIONS, type Lang } from './i18n/translations';
import {
  getInstantNationalSummary,
  syncNationalYearFromApi,
  type DivisionId,
  type NationalYearlySummary,
} from './services/climateApi';

function getInitialPage(embedded = false): PageId {
  if (embedded) return 'home';
  const hash = window.location.hash.replace('#', '').split('?')[0] as PageId;
  if (hash === 'farmer-tools' || hash === 'soil-crop' || hash === 'weather-season' || hash === 'map-3d') {
    return hash;
  }
  return 'home';
}

export function App({
  embedded = false,
  externalLang,
  onExternalLangChange,
}: {
  embedded?: boolean;
  externalLang?: Lang;
  onExternalLangChange?: (lang: Lang) => void;
} = {}) {
  const [activePage, setActivePage] = useState<PageId>(() => getInitialPage(embedded));
  const [internalLang, setInternalLang] = useState<Lang>(externalLang ?? 'bn');
  const lang = externalLang ?? internalLang;
  const setLang = (next: Lang) => {
    setInternalLang(next);
    onExternalLangChange?.(next);
  };
  const [year, setYear] = useState<number>(2026);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>('dhaka');
  const [metric, setMetric] = useState<ClimateMetricKey>('tempAnomalyC');
  const [customApiUrl, setCustomApiUrl] = useState<string>('');
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [summary, setSummary] = useState<NationalYearlySummary>(() =>
    getInstantNationalSummary(2026)
  );

  const t = TRANSLATIONS[lang];

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (!embedded) window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFarmTool = (tool: string) => {
    setActivePage('farmer-tools');
    if (!embedded) window.location.hash = `farmer-tools?tool=${tool}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (embedded) return;
    const onHashChange = () => setActivePage(getInitialPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [embedded]);

  useEffect(() => {
    setSummary(getInstantNationalSummary(year));
  }, [year]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSyncing(true);
      const live = await syncNationalYearFromApi(year, customApiUrl);
      if (!cancelled) {
        setSummary(live);
        setIsSyncing(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [year, customApiUrl]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setYear((prev) =>
        prev >= CLIMATE_API_CONFIG.MAX_YEAR ? CLIMATE_API_CONFIG.MIN_YEAR : prev + 1
      );
    }, 650);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const trendSparkline = useMemo(() => {
    const years = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2026];
    return years.map((y) => ({
      year: y,
      anomaly: getInstantNationalSummary(y).tempAnomalyC,
    }));
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    const live = await syncNationalYearFromApi(year, customApiUrl);
    setSummary(live);
    setIsSyncing(false);
  };

  const renderMapSection = (standalonePage: boolean) => (
    <section
      className={
        standalonePage
          ? 'pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-6xl mx-auto'
          : 'py-16 sm:py-24 px-4 sm:px-8 max-w-6xl mx-auto'
      }
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#485C11]">
            {t.mapPage.eyebrow}
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#141A13] mt-2">
            {t.mapPage.title} ({summary.year})
          </h2>
          {standalonePage && (
            <p className="text-sm sm:text-base text-[#616B5D] mt-2 max-w-2xl">
              {t.mapPage.subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-mono text-[#3A4336] flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                summary.source === 'live-api' || summary.source === 'custom-api'
                  ? 'bg-[#485C11]'
                  : 'bg-amber-500'
              }`}
            />
            {isSyncing
              ? 'Syncing API...'
              : summary.source === 'custom-api'
              ? 'Custom API Active'
              : summary.source === 'live-api'
              ? 'Open-Meteo Live'
              : 'Baseline Model'}
          </div>
          <button
            type="button"
            onClick={handleManualSync}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DFECC6] hover:bg-[#d2e4b2] text-[#2F3E0B] text-xs font-medium px-4 py-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {t.mapPage.refreshYear}
          </button>
        </div>
      </div>

      {/* Yearly Timeline Control Bar */}
      <div className="liquid-glass-card rounded-3xl p-5 sm:p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="h-11 w-11 rounded-full bg-[#485C11] hover:bg-[#37470C] text-white flex items-center justify-center shrink-0 transition shadow-sm cursor-pointer"
              aria-label={isPlaying ? 'Pause timeline' : 'Play yearly timeline'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#616B5D]">
                {t.mapPage.selectedYear}
              </div>
              <div className="font-serif text-3xl sm:text-4xl text-[#141A13] leading-none">
                {year}
              </div>
            </div>
          </div>

          <div className="flex-1 px-1">
            <input
              type="range"
              min={CLIMATE_API_CONFIG.MIN_YEAR}
              max={CLIMATE_API_CONFIG.MAX_YEAR}
              value={year}
              onChange={(e) => {
                setIsPlaying(false);
                setYear(Number(e.target.value));
              }}
              className="w-full climate-slider"
              aria-label="Select climate year"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#616B5D] mt-2">
              <span>1990</span>
              <span>2000</span>
              <span>2010</span>
              <span>2020</span>
              <span>2026</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-2xl bg-white/75 border border-[#E6EAE2] px-3.5 py-2.5">
              <div className="text-[11px] text-[#616B5D]">{t.mapPage.meanTemp}</div>
              <div className="font-mono text-sm sm:text-base font-semibold text-[#141A13]">
                {summary.avgTempC}°C
              </div>
            </div>
            <div className="rounded-2xl bg-white/75 border border-[#E6EAE2] px-3.5 py-2.5">
              <div className="text-[11px] text-[#616B5D]">{t.mapPage.rainfall}</div>
              <div className="font-mono text-sm sm:text-base font-semibold text-[#141A13]">
                {summary.annualRainfallMm}mm
              </div>
            </div>
            <div className="rounded-2xl bg-white/75 border border-[#E6EAE2] px-3.5 py-2.5">
              <div className="text-[11px] text-[#616B5D]">{t.mapPage.seaLevel}</div>
              <div className="font-mono text-sm sm:text-base font-semibold text-[#141A13]">
                +{summary.seaLevelRiseMm}mm
              </div>
            </div>
          </div>
        </div>
      </div>

      <BangladeshMap3D
        divisions={summary.divisions}
        selectedDivisionId={selectedDivisionId}
        onSelectDivision={setSelectedDivisionId}
        metric={metric}
        onChangeMetric={setMetric}
        year={year}
        lang={lang}
        onOpenSoilGuide={() => handleNavigate('soil-crop')}
      />

      {/* Division Chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        {summary.divisions.map((div) => {
          const active = div.id === selectedDivisionId;
          return (
            <button
              key={div.id}
              type="button"
              onClick={() => setSelectedDivisionId(div.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-[#485C11] text-white'
                  : 'bg-[#F3F6EE] text-[#3A4336] hover:bg-[#DFECC6]'
              }`}
            >
              {lang === 'bn' ? div.bnName : div.name} · {div.metrics.tempAnomalyC >= 0 ? '+' : ''}
              {div.metrics.tempAnomalyC}°C
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div id="top" className="min-h-screen bg-white text-[#141A13]">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        lang={lang}
        onChangeLang={setLang}
        onOpenApiModal={() => setIsApiModalOpen(true)}
      />

      {/* PAGE: SOIL & CROP ADVISOR */}
      {activePage === 'farmer-tools' && <FarmerToolsPage lang={lang} />}

      {activePage === 'soil-crop' && (
        <SoilCropPage
          lang={lang}
          divisions={summary.divisions}
          selectedDivisionId={selectedDivisionId}
          onSelectDivision={setSelectedDivisionId}
          year={year}
        />
      )}

      {/* PAGE: WEATHER & SEASONS */}
      {activePage === 'weather-season' && (
        <WeatherSeasonPage
          lang={lang}
          divisions={summary.divisions}
          year={year}
        />
      )}

      {/* PAGE: 3D CLIMATE MAP */}
      {activePage === 'map-3d' && renderMapSection(true)}

      {/* PAGE: HOME */}
      {activePage === 'home' && (
        <>
          {/* HERO SECTION — New Figma Agriculture Template Hero Banner */}
          <section className="relative pt-28 sm:pt-36 overflow-hidden bg-gradient-to-b from-[#F4F6F5] via-[#F7F9F7] to-white">
            {/* Centered Editorial Headline */}
            <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-[#DCE5D0] px-4 py-1.5 text-xs font-medium text-[#485C11] mb-5 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#485C11] animate-pulse" />
                {t.hero.badge}
              </div>
              <h1 className="font-serif text-6xl sm:text-8xl tracking-tight text-[#141A13] leading-[1.03]">
                {t.hero.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#4F594B] max-w-2xl mx-auto font-normal leading-relaxed">
                {t.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('farmer-tools')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141A13] hover:bg-[#485C11] text-white text-sm font-medium px-6 py-3 transition shadow-sm cursor-pointer"
                >
                  <Sprout className="w-4 h-4" />
                  {t.hero.ctaPrimary}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('map-3d')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#DFECC6] hover:bg-[#d2e4b2] text-[#2F3E0B] text-sm font-medium px-6 py-3 transition cursor-pointer"
                >
                  <MapIcon className="w-4 h-4" />
                  {t.hero.ctaSecondary}
                </button>
              </div>
            </div>

            {/* Bangladesh rural landscape hero visual */}
            <div className="relative -mt-6 sm:-mt-14 w-full max-w-7xl mx-auto">
              <img
                src="/assets/landscape-bd.jpeg"
                alt="Bangladesh rural farm landscape with local transport and fields"
                className="w-full h-[360px] sm:h-[540px] object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/40 to-transparent" />

              {/* Floating Liquid Glass Telemetry Card */}
              <div className="hidden sm:block absolute bottom-8 right-8 w-80 liquid-glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#485C11] mb-1">
                  <span>{t.hero.telemetryLabel}</span>
                  <span>{summary.year}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-serif text-3xl text-[#141A13] leading-none">
                    +{summary.tempAnomalyC}°C
                  </span>
                  <div className="flex items-end gap-1.5 h-9">
                    {trendSparkline.map((pt) => {
                      const heightPct = Math.min(100, Math.max(20, (pt.anomaly + 0.15) * 62));
                      const isCurrent = Math.abs(pt.year - year) <= 2;
                      return (
                        <div
                          key={pt.year}
                          className={`w-1.5 rounded-full transition-all duration-300 ${
                            isCurrent ? 'bg-[#485C11]' : 'bg-[#485C11]/45'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 sm:py-20 px-4 sm:px-8 max-w-6xl mx-auto border-t border-[#EAEFE5]">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-mono uppercase tracking-widest text-[#485C11]">{lang === 'bn' ? 'কৃষকের টুলবক্স' : 'FARMER TOOLBOX'}</span>
              <h2 className="font-serif text-4xl sm:text-5xl mt-2">{lang === 'bn' ? 'জমি থেকে ফসল—সব পরিকল্পনা এক জায়গায়' : 'Plan every step, from soil to harvest'}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { id: 'doctor', n: '01', icon: <Sprout/>, title: lang === 'bn' ? 'ফসল ডাক্তার' : 'Rice Doctor', desc: lang === 'bn' ? 'ফসল, মৌসুম ও চাষের সময় সম্পর্কে জানুন।' : 'Explore crop guidance, growing seasons, and planting windows.' },
                { id: 'field', n: '02', icon: <MapIcon/>, title: lang === 'bn' ? 'নিজের জমি জানুন' : 'Know your field', desc: lang === 'bn' ? 'বাংলাদেশের জেলা খুঁজে মাটির তথ্য দেখুন।' : 'Search Bangladesh districts for local soil information.' },
                { id: 'season', n: '03', icon: <CloudSun/>, title: lang === 'bn' ? 'মৌসুম পরিকল্পনা' : 'Plan the season', desc: lang === 'bn' ? 'মাস ও ফসলের মৌসুম ধরে কাজ সাজান।' : 'See what to sow, grow, and prepare each month.' },
                { id: 'inputs', n: '04', icon: <TrendingUp/>, title: lang === 'bn' ? 'খামারের ইনপুট' : 'Plan farm inputs', desc: lang === 'bn' ? 'সার, বীজ ও মাঠের অভিজ্ঞতা লিখে রাখুন।' : 'Keep a record of seed, fertilizer, and field experience.' },
              ].map((card) => <button key={card.n} onClick={() => card.n === '05' ? handleNavigate('weather-season') : openFarmTool(card.id)} className="group text-left rounded-3xl border border-[#E6EAE2] bg-white p-6 sm:p-7 hover:border-[#A9BC8D] hover:shadow-md transition min-h-52">
                <div className="flex items-center justify-between mb-7"><span className="h-11 w-11 rounded-2xl bg-[#F0F7E9] text-[#485C11] grid place-items-center">{card.icon}</span><span className="text-xs font-mono text-[#B6BEB0]">{card.n}</span></div>
                <h3 className="font-semibold text-lg mb-2">{card.title}</h3><p className="text-sm text-[#687263] leading-relaxed">{card.desc}</p><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#27634D] mt-5">{lang === 'bn' ? 'টুল খুলুন' : 'Open tool'} <ArrowUpRight className="w-4 h-4"/></span>
              </button>)}
            </div>
          </section>

          {/* CORE HIGHLIGHTS SECTION */}
          <section className="py-20 sm:py-24 px-4 sm:px-8 max-w-6xl mx-auto border-t border-[#EAEFE5]">
            <div className="max-w-2xl mb-14">
              <span className="text-xs font-mono uppercase tracking-widest text-[#485C11]">
                {t.highlights.eyebrow}
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#141A13] mt-3 mb-4 leading-[1.12]">
                {t.highlights.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#616B5D] leading-relaxed">
                {t.highlights.sub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {[
                { icon: <Sprout className="w-5 h-5 text-[#485C11] mb-4" />, page: 'soil-crop' as PageId, ...t.highlights.cards[0] },
                { icon: <TrendingUp className="w-5 h-5 text-[#485C11] mb-4" />, page: 'soil-crop' as PageId, ...t.highlights.cards[1] },
                { icon: <CloudSun className="w-5 h-5 text-[#485C11] mb-4" />, page: 'weather-season' as PageId, ...t.highlights.cards[2] },
                { icon: <CloudRain className="w-5 h-5 text-[#485C11] mb-4" />, page: 'map-3d' as PageId, ...t.highlights.cards[3] },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => handleNavigate(card.page)}
                  className="text-left pt-5 border-t border-[#E6EAE2] hover:border-[#485C11] transition group cursor-pointer"
                >
                  {card.icon}
                  <h3 className="font-serif text-xl text-[#141A13] mb-2 group-hover:text-[#485C11] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#616B5D] leading-relaxed">
                    {card.desc}
                  </p>
                </button>
              ))}
            </div>

            {/* Old Hero Banner Reused Here: Rural Bangladesh Mustard & Paddy Landscape */}
            <div className="relative rounded-[28px] sm:rounded-[34px] overflow-hidden aspect-[16/8] bg-[#F2F5EE] mb-8">
              <img
                src="/assets/hero-banner.jpg"
                alt="Rural Bangladesh mustard and rice landscape"
                className="w-full h-full object-cover animate-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141A13]/45 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 liquid-glass-pill rounded-full px-4 py-2 text-xs font-medium text-[#141A13]">
                {lang === 'bn'
                  ? 'বাংলাদেশের মাঠ পর্যায়ের ফসল ও মাটির বাস্তব চিত্র'
                  : 'Field-ready insights for Bangladesh’s rice & mustard crops'}
              </div>
            </div>

            {/* Realistic Bangladesh Paddy Harvest Banner */}
            <div className="relative rounded-[28px] sm:rounded-[34px] overflow-hidden aspect-[16/8] bg-[#F2F5EE]">
              <img
                src="/assets/farmers-harvest.jpg"
                alt="Bangladeshi farmers harvesting paddy"
                className="w-full h-full object-cover animate-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141A13]/45 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 liquid-glass-pill rounded-full px-4 py-2 text-xs font-medium text-[#141A13]">
                {lang === 'bn'
                  ? 'বাংলাদেশের ধান কাটার মৌসুম ও ফসল সংগ্রহ'
                  : 'Seasonal harvest guidance across all 64 districts'}
              </div>
            </div>
          </section>

          {/* INTERACTIVE 3D MAP ON HOME */}
          {renderMapSection(false)}

          {/* SEE THE BIG PICTURE (3D Topographic Map Asset) */}
          <section className="py-20 px-4 sm:px-8 max-w-6xl mx-auto border-t border-[#EAEFE5]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div>
                <h2 className="font-serif text-4xl sm:text-5xl text-[#141A13] mb-4">
                  {lang === 'bn' ? 'আপনার মাটি, আপনার ফসল' : 'Your Soil, Your Harvest'}
                </h2>
                <p className="text-sm sm:text-base text-[#616B5D] leading-relaxed mb-8">
                  {lang === 'bn'
                    ? 'দেশের প্রতিটি বিভাগের মাটির পিএইচ ও পুষ্টিগুণ অনুযায়ী সঠিক ফসল এবং রোপণের উপযুক্ত মৌসুম বেছে নিন।'
                    : 'Match every division’s soil pH and nutrient profile with resilient crops and safe planting windows.'}
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('farmer-tools')}
                    className="rounded-full bg-[#485C11] hover:bg-[#37470C] text-white text-xs sm:text-sm font-medium px-6 py-3 transition cursor-pointer"
                  >
                    {t.hero.ctaPrimary}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('weather-season')}
                    className="rounded-full bg-[#DFECC6] hover:bg-[#d2e4b2] text-[#2F3E0B] text-xs sm:text-sm font-medium px-6 py-3 transition cursor-pointer"
                  >
                    {t.nav.weatherSeason}
                  </button>
                </div>
              </div>

              <div className="rounded-[28px] sm:rounded-[34px] overflow-hidden bg-[#EFF3EA] aspect-[4/4.2] shadow-sm">
                <img
                  src="/assets/bd-3d-map.avif"
                  alt="3D Topographic Map of Bangladesh"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>

          {/* EDITORIAL QUOTE WITH REALISTIC LANDSCAPE */}
          <section className="py-16 px-4 sm:px-8 max-w-6xl mx-auto border-t border-[#EAEFE5]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div className="rounded-[28px] overflow-hidden aspect-[4/3.6] bg-[#F2F5EE]">
                <img
                  src="/assets/landscape-bd.jpeg"
                  alt="Bangladesh agricultural delta"
                  className="w-full h-full object-cover animate-ken-burns"
                />
              </div>
              <div>
                <blockquote className="font-serif text-3xl sm:text-4xl text-[#141A13] leading-snug mb-6">
                  {lang === 'bn'
                    ? '“সঠিক সময়ে মাটির তথ্য ও আবহাওয়ার পূর্বাভাস হাতে পেলে বাংলাদেশের প্রতিটি কৃষক জলবায়ু পরিবর্তনের ঝুঁকি জয় করতে পারবেন।”'
                    : '“When local soil nutrients and shifting weather forecasts sit in one place, every farmer in Bangladesh can plant with confidence.”'}
                </blockquote>
                <div className="text-sm font-medium text-[#141A13]">{t.brand}</div>
                <div className="text-xs text-[#616B5D]">{t.hero.badge}</div>
              </div>
            </div>
          </section>
        </>
      )}

      <Footer
        lang={lang}
        onNavigate={handleNavigate}
        onOpenApiModal={() => setIsApiModalOpen(true)}
      />

      <ApiConfigModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        customUrl={customApiUrl}
        onSaveCustomUrl={setCustomApiUrl}
        activeSource={summary.source}
        year={year}
      />
    </div>
  );
}

export default App;
