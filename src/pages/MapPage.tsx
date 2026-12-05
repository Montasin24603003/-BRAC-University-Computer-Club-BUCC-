import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, CloudSun, Sprout, Satellite, Map as MapIcon, Search } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { BangladeshMap } from '../components/BangladeshMap';
import { TelemetryPanel } from '../components/TelemetryPanel';
import { BANGLADESH_REGIONS, POPULAR_CROPS } from '../data/bangladeshRegions';
import {
  fetchAllRegionsQuickWeather,
  fetchPointTelemetry,
  getSamplePointTelemetry,
  reverseGeocodePoint,
} from '../services/weatherApi';
import { fetchSoilTelemetry, SoilTelemetry } from '../services/soilApi';
import { generateAgriAdvisory } from '../services/agriAdvisor';
import { useLanguage } from '../context/LanguageContext';
import {
  BangladeshRegion,
  CustomMapPoint,
  LiveWeatherTelemetry,
  MapLayerMode,
  RegionQuickWeather,
  TileStyle,
} from '../types/agri';

const DIVISIONS: Array<{ id: string; en: string; bn: string }> = [
  { id: 'All', en: 'All', bn: 'সব বিভাগ' },
  { id: 'Dhaka', en: 'Dhaka', bn: 'ঢাকা' },
  { id: 'Rajshahi', en: 'Rajshahi', bn: 'রাজশাহী' },
  { id: 'Rangpur', en: 'Rangpur', bn: 'রংপুর' },
  { id: 'Sylhet', en: 'Sylhet', bn: 'সিলেট' },
  { id: 'Khulna', en: 'Khulna', bn: 'খুলনা' },
  { id: 'Chattogram', en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { id: 'Barishal', en: 'Barishal', bn: 'বরিশাল' },
  { id: 'Mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ' },
];

const CROP_BN: Record<string, string> = {
  'All Crops': 'সব ফসল',
  'Boro Rice': 'বোরো ধান',
  'Aman Rice': 'আমন ধান',
  Potato: 'আলু',
  Wheat: 'গম',
  Maize: 'ভুট্টা',
  Tea: 'চা',
  Mango: 'আম',
  Jute: 'পাট',
  'Winter Vegetables': 'শীতকালীন সবজি',
};

export function ToggleButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
        active ? 'bg-[#F4C430] text-[#141A17] shadow-xs' : 'text-slate-600 hover:text-[#141A17]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function MapPage() {
  const { bn, t } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<BangladeshRegion | null>(BANGLADESH_REGIONS[0]);
  const [customPoint, setCustomPoint] = useState<CustomMapPoint | null>(null);
  const [divisionFilter, setDivisionFilter] = useState('All');
  const [cropFilter, setCropFilter] = useState('All Crops');
  const [searchQuery, setSearchQuery] = useState('');
  const [layerMode, setLayerMode] = useState<MapLayerMode>('suitability');
  const [tileStyle, setTileStyle] = useState<TileStyle>('street');

  const [quickWeather, setQuickWeather] = useState<Record<string, RegionQuickWeather>>({});
  const [telemetry, setTelemetry] = useState<LiveWeatherTelemetry | null>(null);
  const [soilTelemetry, setSoilTelemetry] = useState<SoilTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(true);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);

  const filteredRegions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BANGLADESH_REGIONS.filter((r) => {
      const matchesDivision = divisionFilter === 'All' || r.division === divisionFilter;
      const matchesCrop = cropFilter === 'All Crops' || r.primaryCrops.includes(cropFilter);
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.bnName.includes(q) ||
        r.division.toLowerCase().includes(q) ||
        r.primaryCrops.some((c) => c.toLowerCase().includes(q));
      return matchesDivision && matchesCrop && matchesQuery;
    });
  }, [divisionFilter, cropFilter, searchQuery]);

  useEffect(() => {
    let active = true;
    fetchAllRegionsQuickWeather(BANGLADESH_REGIONS)
      .then((data) => active && setQuickWeather(data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadTelemetry = useCallback(async (lat: number, lng: number, reg?: BangladeshRegion | null) => {
    setLoadingTelemetry(true);
    setTelemetryError(null);
    const soilPromise = fetchSoilTelemetry(lat, lng, reg);
    try {
      const [weatherData, soilData] = await Promise.all([fetchPointTelemetry(lat, lng), soilPromise]);
      setTelemetry(weatherData);
      setSoilTelemetry(soilData);
    } catch (err) {
      setTelemetryError(
        err instanceof Error
          ? `${err.message} — Showing offline sample baseline.`
          : 'No live connection — showing offline sample baseline.'
      );
      setTelemetry(getSamplePointTelemetry(lat, lng));
      setSoilTelemetry(await soilPromise);
    } finally {
      setLoadingTelemetry(false);
    }
  }, []);

  useEffect(() => {
    if (selectedRegion) loadTelemetry(selectedRegion.lat, selectedRegion.lng, selectedRegion);
    else if (customPoint) loadTelemetry(customPoint.lat, customPoint.lng, null);
  }, [selectedRegion, customPoint?.lat, customPoint?.lng, loadTelemetry]);

  const handleSelectRegion = useCallback((region: BangladeshRegion) => {
    setCustomPoint(null);
    setSelectedRegion(region);
  }, []);

  const handleMapClick = useCallback(async (lat: number, lng: number) => {
    setSelectedRegion(null);
    setCustomPoint({ lat, lng, placeName: `Locating (${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E)…` });
    const geo = await reverseGeocodePoint(lat, lng);
    setCustomPoint({ lat, lng, placeName: geo.placeName, districtHint: geo.districtHint });
  }, []);

  const handleRefresh = useCallback(() => {
    if (selectedRegion) loadTelemetry(selectedRegion.lat, selectedRegion.lng, selectedRegion);
    else if (customPoint) loadTelemetry(customPoint.lat, customPoint.lng, null);
  }, [selectedRegion, customPoint, loadTelemetry]);

  const advisory = useMemo(
    () => (telemetry ? generateAgriAdvisory(telemetry, selectedRegion) : null),
    [telemetry, selectedRegion]
  );

  return (
    <>
      <PageHeader
        crumb={t('Farm Map', 'মাঠের মানচিত্র')}
        eyebrow={t('Live Bangladesh Geo-Intelligence', 'বাংলাদেশের লাইভ কৃষি ও আবহাওয়া মানচিত্র')}
        title={t('Farming, Cultivation & Weather Suitability Map', 'চাষাবাদ, মাটি ও আবহাওয়ার উপযোগিতা মানচিত্র')}
        subtitle={t(
          'Search any Bangladesh district or tap anywhere on the map for real-time weather, soil moisture, pH, and seasonal crop suitability.',
          'যেকোনো জেলা খুঁজুন বা মানচিত্রের যেকোনো স্থানে ক্লিক করে লাইভ আবহাওয়া, মাটির আর্দ্রতা, pH এবং ফসলের উপযোগিতা দেখুন।'
        )}
        image="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=2000&q=80"
      />

      <section className="bg-[#F7F8F5] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                <ToggleButton
                  active={layerMode === 'suitability'}
                  onClick={() => setLayerMode('suitability')}
                  icon={<Sprout className="h-3.5 w-3.5" />}
                  label={t('Suitability', 'উপযোগিতা')}
                />
                <ToggleButton
                  active={layerMode === 'weather'}
                  onClick={() => setLayerMode('weather')}
                  icon={<CloudSun className="h-3.5 w-3.5" />}
                  label={t('Weather', 'আবহাওয়া')}
                />
                <ToggleButton
                  active={layerMode === 'cultivation'}
                  onClick={() => setLayerMode('cultivation')}
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label={t('Agro-Risk', 'জলবায়ু ঝুঁকি')}
                />
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                <ToggleButton
                  active={tileStyle === 'street'}
                  onClick={() => setTileStyle('street')}
                  icon={<MapIcon className="h-3.5 w-3.5" />}
                  label={t('Street', 'সাধারণ')}
                />
                <ToggleButton
                  active={tileStyle === 'satellite'}
                  onClick={() => setTileStyle('satellite')}
                  icon={<Satellite className="h-3.5 w-3.5" />}
                  label={t('Satellite', 'স্যাটেলাইট')}
                />
                <ToggleButton
                  active={tileStyle === 'dark'}
                  onClick={() => setTileStyle('dark')}
                  icon={<MapIcon className="h-3.5 w-3.5" />}
                  label={t('Dark', 'ডার্ক')}
                />
              </div>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search district or crop (e.g. Bogura, Tea)…', 'জেলা বা ফসল খুঁজুন (যেমন বগুড়া, চা)…')}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-medium outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t('Division:', 'বিভাগ:')}
              </span>
              {DIVISIONS.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => setDivisionFilter(div.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
                    divisionFilter === div.id
                      ? 'bg-[#173e2a] text-white'
                      : 'bg-[#F7F8F5] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {bn ? div.bn : div.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t('Popular Crops:', 'প্রধান ফসল:')}
              </span>
              {POPULAR_CROPS.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setCropFilter(crop)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                    cropFilter === crop
                      ? 'bg-[#F4C430] text-[#141A17]'
                      : 'bg-[#F7F8F5] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {bn ? CROP_BN[crop] ?? crop : crop}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BangladeshMap
                regions={filteredRegions}
                quickWeather={quickWeather}
                selectedRegion={selectedRegion}
                customPoint={customPoint}
                layerMode={layerMode}
                tileStyle={tileStyle}
                onSelectRegion={handleSelectRegion}
                onMapClick={handleMapClick}
              />
            </div>
            <div className="lg:col-span-5">
              <TelemetryPanel
                region={selectedRegion}
                customPoint={customPoint}
                telemetry={telemetry}
                soil={soilTelemetry}
                advisory={advisory}
                loading={loadingTelemetry}
                error={telemetryError}
                onRefresh={handleRefresh}
              />
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t(`Agricultural Zones (${filteredRegions.length})`, `কৃষি অঞ্চলসমূহ (${filteredRegions.length})`)}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {filteredRegions.map((region) => {
                const qw = quickWeather[region.id];
                const isActive = selectedRegion?.id === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => handleSelectRegion(region)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      isActive
                        ? 'border-[#173e2a] bg-[#173e2a] text-white shadow-sm'
                        : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold">
                        {bn ? region.bnName.split(' ')[0] : region.name.split(' ')[0]}
                      </span>
                      {qw && (
                        <span className={`text-[11px] font-bold ${isActive ? 'text-lime-300' : 'text-emerald-700'}`}>
                          {Math.round(qw.temperature)}°
                        </span>
                      )}
                    </div>
                    <p className={`mt-0.5 truncate text-[10px] ${isActive ? 'text-emerald-100/80' : 'text-slate-500'}`}>
                      {bn ? CROP_BN[region.primaryCrops[0]] ?? region.primaryCrops[0] : region.primaryCrops[0]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
