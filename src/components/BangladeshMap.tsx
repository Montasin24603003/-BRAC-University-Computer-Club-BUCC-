import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RotateCcw } from 'lucide-react';
import { BANGLADESH_BOUNDS } from '../data/bangladeshRegions';
import { createBangladeshMap, createTileLayer } from '../lib/mapUtils';
import { useLanguage } from '../context/LanguageContext';
import {
  BangladeshRegion,
  CustomMapPoint,
  MapLayerMode,
  RegionQuickWeather,
  TileStyle,
} from '../types/agri';

interface BangladeshMapProps {
  regions: BangladeshRegion[];
  quickWeather: Record<string, RegionQuickWeather>;
  selectedRegion: BangladeshRegion | null;
  customPoint: CustomMapPoint | null;
  layerMode: MapLayerMode;
  tileStyle: TileStyle;
  onSelectRegion: (region: BangladeshRegion) => void;
  onMapClick: (lat: number, lng: number) => void;
}

function getZoneColor(
  region: BangladeshRegion,
  weather: RegionQuickWeather | undefined,
  mode: MapLayerMode
): string {
  if (mode === 'cultivation') {
    const riskColors: Record<BangladeshRegion['climateRisk'], string> = {
      Moderate: '#15803d',
      Drought: '#d97706',
      'Flash Flood': '#0284c7',
      Salinity: '#7c3aed',
      Cyclone: '#e11d48',
      'River Erosion': '#ea580c',
    };
    return riskColors[region.climateRisk] ?? '#15803d';
  }

  if (mode === 'weather') {
    const temp = weather?.temperature ?? 26;
    if (temp >= 33) return '#dc2626';
    if (temp >= 28) return '#d97706';
    if (temp >= 20) return '#15803d';
    return '#0284c7';
  }

  // suitability mode
  const score = weather?.suitabilityScore ?? 82;
  if (score >= 80) return '#15803d';
  if (score >= 65) return '#d97706';
  return '#e11d48';
}

export function BangladeshMap({
  regions,
  quickWeather,
  selectedRegion,
  customPoint,
  layerMode,
  tileStyle,
  onSelectRegion,
  onMapClick,
}: BangladeshMapProps) {
  const { bn, t } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const customMarkerRef = useRef<L.Marker | null>(null);
  const onMapClickRef = useRef(onMapClick);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = createBangladeshMap(containerRef.current);
    tileLayerRef.current = createTileLayer(tileStyle).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      onMapClickRef.current(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;

    return () => {
      map.stop();
      map.off();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update tile style dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = createTileLayer(tileStyle).addTo(map);
  }, [tileStyle]);

  // Render region circles and interactive badges
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    regions.forEach((region) => {
      const weather = quickWeather[region.id];
      const color = getZoneColor(region, weather, layerMode);
      const isSelected = selectedRegion?.id === region.id;

      const circle = L.circle([region.lat, region.lng], {
        radius: isSelected ? region.radiusMeters * 1.18 : region.radiusMeters,
        color: isSelected ? '#141A17' : color,
        weight: isSelected ? 2.5 : 1.5,
        fillColor: color,
        fillOpacity: isSelected ? 0.3 : 0.18,
      });

      circle.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectRegion(region);
      });

      circle.addTo(layerGroup);

      const badgeMetric =
        layerMode === 'weather'
          ? weather
            ? `${Math.round(weather.temperature)}°C`
            : '—'
          : layerMode === 'cultivation'
          ? region.primaryCrops[0].split(' ')[0]
          : weather
          ? `${weather.suitabilityScore}%`
          : '•••';

      const icon = L.divIcon({
        className: 'custom-agri-marker',
        html: `
          <div style="
            display:inline-flex;
            width:max-content;
            align-items:center;
            gap:5px;
            padding:4px 9px;
            border-radius:999px;
            background:${isSelected ? '#141A17' : 'rgba(255,255,255,0.96)'};
            color:${isSelected ? '#ffffff' : '#141A17'};
            border:1.5px solid ${isSelected ? '#F4C430' : color};
            font-size:11px;
            font-weight:700;
            white-space:nowrap;
            box-shadow:0 4px 12px rgba(15,23,42,0.22);
            transform:translate(-50%,-50%);
            cursor:pointer;
          ">
            <span style="width:7px;height:7px;flex-shrink:0;border-radius:50%;background:${
              isSelected ? '#F4C430' : color
            };display:inline-block;"></span>
            <span>${region.name.split(' ')[0]}</span>
            <span style="color:${isSelected ? '#F4C430' : color};">${badgeMetric}</span>
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([region.lat, region.lng], { icon });
      marker.bindTooltip(
        `<div style="font-size:12px;color:#141A17;">
          <strong>${region.name}</strong> (${region.bnName})<br/>
          <span style="color:#64748b;">${region.aez}</span><br/>
          Crops: <strong>${region.primaryCrops.slice(0, 3).join(', ')}</strong>
        </div>`,
        { direction: 'top', offset: [0, -14], opacity: 0.98 }
      );

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectRegion(region);
      });

      marker.addTo(layerGroup);
    });
  }, [regions, quickWeather, selectedRegion, layerMode, onSelectRegion]);

  // Pan gently when a region is selected
  const initialMountRef = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedRegion) return;
    if (initialMountRef.current) {
      initialMountRef.current = false;
      return;
    }
    map.panTo([selectedRegion.lat, selectedRegion.lng], {
      animate: false,
    });
  }, [selectedRegion]);

  // Custom clicked GPS pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (customMarkerRef.current) {
      map.removeLayer(customMarkerRef.current);
      customMarkerRef.current = null;
    }

    if (customPoint) {
      const pinIcon = L.divIcon({
        className: 'custom-gps-pin',
        html: `
          <div style="
            width:18px;
            height:18px;
            border-radius:50%;
            background:#F4C430;
            border:3px solid #141A17;
            box-shadow:0 0 0 6px rgba(244,196,48,0.35), 0 4px 12px rgba(0,0,0,0.25);
            transform:translate(-50%,-50%);
          "></div>
        `,
        iconSize: [0, 0],
      });

      customMarkerRef.current = L.marker([customPoint.lat, customPoint.lng], {
        icon: pinIcon,
      })
        .bindPopup(
          `<div style="font-size:12px;line-height:1.45;">
            <strong style="color:#141A17;">Custom Field Pin</strong><br/>
            <span>${customPoint.placeName}</span><br/>
            <span style="color:#64748b;">${customPoint.lat.toFixed(4)}°N, ${customPoint.lng.toFixed(4)}°E</span>
          </div>`
        )
        .addTo(map);
    }
  }, [customPoint]);

  const handleResetView = () => {
    mapRef.current?.fitBounds(BANGLADESH_BOUNDS, { padding: [18, 18] });
  };

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#edf1ec] shadow-sm lg:h-[680px]">
      <div ref={containerRef} className="h-full w-full z-0" />

      {/* Top-Right Reset BD View Overlay Button */}
      <button
        type="button"
        onClick={handleResetView}
        className="absolute right-3 top-3 z-[400] inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#141A17] shadow-md backdrop-blur-md transition-colors hover:bg-[#F4C430]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{t('Reset BD View', 'পুরো মানচিত্র')}</span>
      </button>

      {/* Clean White Floating Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-[400] max-w-[280px] rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-[11px] shadow-md backdrop-blur-md">
        <p className="font-bold uppercase tracking-wider text-[#141A17]">
          {layerMode === 'suitability'
            ? t('Farming Suitability', 'চাষাবাদ উপযোগিতা')
            : layerMode === 'weather'
            ? t('Live Temperature', 'বর্তমান তাপমাত্রা')
            : t('Agro-Climate Risk', 'কৃষি-জলবায়ু ঝুঁকি')}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-slate-600">
          {layerMode === 'suitability' && (
            <>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-emerald-700" /> {bn ? '৮০%+ উত্তম' : '80%+ Optimal'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-amber-600" /> {bn ? '৬৫–৭৯% ভালো' : '65–79% Good'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-rose-600" /> {bn ? '<৬৫% ঝুঁকি' : '<65% Stress'}
              </span>
            </>
          )}
          {layerMode === 'weather' && (
            <>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-sky-600" /> &lt;20°C
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-emerald-700" /> 20–27°C
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-amber-600" /> 28–32°C
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-red-600" /> 33°C+
              </span>
            </>
          )}
          {layerMode === 'cultivation' && (
            <>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-emerald-700" /> {bn ? 'স্বাভাবিক' : 'Moderate'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-amber-600" /> {bn ? 'খরা' : 'Drought'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-sky-600" /> {bn ? 'আকস্মিক বন্যা' : 'Flash Flood'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-violet-600" /> {bn ? 'লবণাক্ততা' : 'Salinity'}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-rose-600" /> {bn ? 'ঘূর্ণিঝড়' : 'Cyclone'}
              </span>
            </>
          )}
        </div>
        <p className="mt-1.5 border-t border-slate-200 pt-1.5 text-[10px] text-slate-500">
          {t(
            'Click any district badge or tap anywhere in Bangladesh for live GPS soil & weather analysis.',
            'যেকোনো জেলা ব্যাজে বা মানচিত্রের যেকোনো স্থানে ক্লিক করে লাইভ মাটি ও আবহাওয়ার তথ্য দেখুন।'
          )}
        </p>
      </div>
    </div>
  );
}
