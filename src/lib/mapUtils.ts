import L from 'leaflet';
import {
  BANGLADESH_BORDER_COORDS,
  BANGLADESH_BOUNDS,
  BANGLADESH_CENTER,
} from '../data/bangladeshRegions';
import { TileStyle } from '../types/agri';

export const TILE_URLS: Record<TileStyle, { url: string; attribution: string }> = {
  street: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors · Weather: Open-Meteo.com',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Imagery &copy; Esri · Weather: Open-Meteo.com',
  },
  dark: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri · Weather: Open-Meteo.com',
  },
};

export function createTileLayer(style: TileStyle): L.TileLayer {
  return L.tileLayer(TILE_URLS[style].url, {
    attribution: TILE_URLS[style].attribution,
    maxZoom: 18,
  });
}

/** Creates a Leaflet map framed on Bangladesh with the border outline. */
export function createBangladeshMap(
  container: HTMLElement,
  options: { showBorder?: boolean } = {}
): L.Map {
  const map = L.map(container, {
    center: BANGLADESH_CENTER,
    zoom: 7,
    minZoom: 6,
    maxZoom: 15,
    maxBounds: [
      [19.5, 86.5],
      [27.8, 94.0],
    ],
    zoomControl: true,
  });

  map.attributionControl.setPrefix(false);
  map.fitBounds(BANGLADESH_BOUNDS, { padding: [18, 18] });

  if (options.showBorder !== false) {
    L.polygon(BANGLADESH_BORDER_COORDS, {
      color: '#15803d',
      weight: 2,
      dashArray: '6 4',
      fillColor: '#15803d',
      fillOpacity: 0.04,
      interactive: false,
    }).addTo(map);
  }

  return map;
}

export function resetBangladeshView(map: L.Map | null) {
  map?.fitBounds(BANGLADESH_BOUNDS, { padding: [18, 18] });
}

export function pillIconHtml(opts: {
  label: string;
  metric?: string;
  color: string;
  selected?: boolean;
}): string {
  const { label, metric, color, selected } = opts;
  return `
    <div style="
      display:inline-flex;width:max-content;align-items:center;gap:5px;
      padding:4px 9px;border-radius:999px;
      background:${selected ? '#141A17' : 'rgba(255,255,255,0.96)'};
      color:${selected ? '#ffffff' : '#141A17'};
      border:1.5px solid ${selected ? '#F4C430' : color};
      font-size:11px;font-weight:700;white-space:nowrap;
      box-shadow:0 4px 12px rgba(15,23,42,0.22);
      transform:translate(-50%,-50%);cursor:pointer;">
      <span style="width:7px;height:7px;flex-shrink:0;border-radius:50%;background:${
        selected ? '#F4C430' : color
      };display:inline-block;"></span>
      <span>${label}</span>
      ${metric ? `<span style="color:${selected ? '#F4C430' : color};">${metric}</span>` : ''}
    </div>`;
}
