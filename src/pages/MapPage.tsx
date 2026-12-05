import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, CloudSun, Sprout, Satellite, Map as MapIcon, Search } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { BangladeshMap } from '../components/BangladeshMap';
import { TelemetryPanel } from '../components/TelemetryPanel';
import { BANGLADESH_REGIONS, POPULAR_CROPS } from '../data/bangladeshRegions';
import { fetchAllRegionsQuickWeather, fetchPointTelemetry, getSamplePointTelemetry, reverseGeocodePoint } from '../services/weatherApi';
import { fetchSoilTelemetry, SoilTelemetry } from '../services/soilApi';
import { generateAgriAdvisory } from '../services/agriAdvisor';
import {
  BangladeshRegion,
  CustomMapPoint,
  LiveWeatherTelemetry,
  MapLayerMode,
  RegionQuickWeather,
  TileStyle,
} from '../types/agri';

const DIVISIONS = ['All', 'Dhaka', 'Rajshahi', 'Rangpur', 'Sylhet', 'Khulna', 'Chattogram', 'Barishal', 'Mymensingh'];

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
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
        active ? 'bg-[#F4C430] text-[#141A17] shadow-xs' : 'text-slate-600 hover:text-[#141A17]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function MapPage() {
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
    if (selectedRegion) loadTelemetry(selectedRegion.lat, selectedRegion.lng);
    else if (customPoint) loadTelemetry(customPoint.lat, customPoint.lng);
  }, [selectedRegion, customPoint, loadTelemetry]);

  const advisory = useMemo(
    () => (telemetry ? generateAgriAdvisory(telemetry, selectedRegion) : null),
    [telemetry, selectedRegion]
  );

  return (
    <>
      <PageHeader
        crumb="Farm Map"
        eyebrow="Live Bangladesh Geo-Intelligence"
        title="Farming, Cultivation & Weather Suitability Map"
        subtitle="Explore all 8 divisions with real-time soil moisture, weather forecasts and crop suitability. Click any district hub or tap anywhere on the map for instant field data."
        image="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=2000&q=80"
      />

      <section className="bg-[#F7F8F5] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                <ToggleButton active={layerMode === 'suitability'} onClick={() => setLayerMode('suitability')} icon={<Sprout className="h-3.5 w-3.5" />} label="Suitability" />
                <ToggleButton active={layerMode === 'weather'} onClick={() => setLayerMode('weather')} icon={<CloudSun className="h-3.5 w-3.5" />} label="Weather" />
                <ToggleButton active={layerMode === 'cultivation'} onClick={() => setLayerMode('cultivation')} icon={<Layers className="h-3.5 w-3.5" />} label="Agro-Risk" />
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                <ToggleButton active={tileStyle === 'street'} onClick={() => setTileStyle('street')} icon={<MapIcon className="h-3.5 w-3.5" />} label="Street" />
                <ToggleButton active={tileStyle === 'satellite'} onClick={() => setTileStyle('satellite')} icon={<Satellite className="h-3.5 w-3.5" />} label="Satellite" />
                <ToggleButton active={tileStyle === 'dark'} onClick={() => setTileStyle('dark')} icon={<MapIcon className="h-3.5 w-3.5" />} label="Dark" />
              </div>
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search district or crop (e.g. Tea, Potato)…"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-[#141A17] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Division:</span>
              {DIVISIONS.map((div) => (
                <button
                  key={div}
                  onClick={() => setDivisionFilter(div)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    divisionFilter === div ? 'bg-[#141A17] text-white' : 'bg-[#F7F8F5] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {div}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Popular Crops:</span>
              {POPULAR_CROPS.map((crop) => (
                <button
                  key={crop}
                  onClick={() => setCropFilter(crop)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    cropFilter === crop ? 'bg-[#F4C430] text-[#141A17]' : 'bg-[#F7F8F5] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {crop}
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
              Agricultural Zones ({filteredRegions.length})
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {filteredRegions.map((region) => {
                const qw = quickWeather[region.id];
                const isActive = selectedRegion?.id === region.id;
                return (
                  <button
                    key={region.id}
                    onClick={() => handleSelectRegion(region)}
                    className={`rounded-lg border p-2.5 text-left transition-all ${
                      isActive ? 'border-[#141A17] bg-[#141A17] text-white' : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold">{region.name.split(' ')[0]}</span>
                      {qw && (
                        <span className={`text-[11px] font-bold ${isActive ? 'text-[#F4C430]' : 'text-emerald-700'}`}>
                          {Math.round(qw.temperature)}°
                        </span>
                      )}
                    </div>
                    <p className={`mt-0.5 truncate text-[10px] ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                      {region.primaryCrops[0]}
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
