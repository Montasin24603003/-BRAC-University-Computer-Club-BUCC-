import { useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCw,
  Pause,
  Play,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Search,
  Eye,
  ExternalLink,
  Sprout,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CROP_3D_CATALOG,
  CROP_CATEGORIES,
  Crop3DSpec,
  CropCategory,
} from '../data/crops3d';

export type Crop3DId = string;

const STAGES = [
  { en: 'Seedling', bn: 'চারা' },
  { en: 'Vegetative', bn: 'বাড়ন্ত' },
  { en: 'Flowering', bn: 'ফুল / থোড়' },
  { en: 'Harvest', bn: 'পরিপক্ব' },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Segment3D {
  a: Vec3;
  b: Vec3;
  color: string;
  width: number;
}

interface Sphere3D {
  p: Vec3;
  r: number;
  color: string;
}

interface BotanicalApiInfo {
  extract: string;
  thumbnail?: string;
  pageUrl?: string;
  observationsCount?: number;
  taxonPhoto?: string;
  source: string;
}

const apiCache = new Map<string, BotanicalApiInfo>();

async function fetchBotanicalProfile(crop: Crop3DSpec): Promise<BotanicalApiInfo> {
  const key = crop.id;
  if (apiCache.has(key)) return apiCache.get(key)!;

  let extract = '';
  let thumbnail: string | undefined;
  let pageUrl: string | undefined;
  let observationsCount: number | undefined;
  let taxonPhoto: string | undefined;

  const [wikiRes, inatRes] = await Promise.all([
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(crop.wikiSlug)}`).catch(
      () => null
    ),
    fetch(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(crop.scientific)}&per_page=1`
    ).catch(() => null),
  ]);

  if (wikiRes && wikiRes.ok) {
    try {
      const w = await wikiRes.json();
      extract = typeof w.extract === 'string' ? w.extract : '';
      thumbnail = w?.thumbnail?.source;
      pageUrl = w?.content_urls?.desktop?.page;
    } catch {
      // optional
    }
  }

  if (inatRes && inatRes.ok) {
    try {
      const n = await inatRes.json();
      const top = n?.results?.[0];
      if (top) {
        observationsCount = typeof top.observations_count === 'number' ? top.observations_count : undefined;
        taxonPhoto = top?.default_photo?.medium_url;
      }
    } catch {
      // optional
    }
  }

  const info: BotanicalApiInfo = {
    extract,
    thumbnail: thumbnail || taxonPhoto,
    pageUrl,
    observationsCount,
    taxonPhoto,
    source: extract || observationsCount ? 'Wikipedia REST + iNaturalist API' : 'Local Botanical Profile',
  };
  apiCache.set(key, info);
  return info;
}

function project(p: Vec3, yaw: number, pitch: number, zoom: number, cx: number, cy: number) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  const persp = 440 / (440 + z2 * 1.1);
  return {
    sx: cx + x1 * zoom * persp,
    sy: cy - y2 * zoom * persp,
    depth: z2,
    scale: zoom * persp,
  };
}

function buildCropGeometry(
  spec: Crop3DSpec,
  stage: number,
  showRoots: boolean
): { segments: Segment3D[]; spheres: Sphere3D[] } {
  const segments: Segment3D[] = [];
  const spheres: Sphere3D[] = [];
  const g = ([0.36, 0.68, 0.9, 1.0][stage] ?? 1.0) * spec.heightScale;
  const groundY = -48;

  // Soil surface grid
  for (let i = -2; i <= 2; i++) {
    segments.push({
      a: { x: i * 24, y: groundY, z: -48 },
      b: { x: i * 24, y: groundY, z: 48 },
      color: 'rgba(115, 84, 50, 0.34)',
      width: 1.4,
    });
    segments.push({
      a: { x: -48, y: groundY, z: i * 24 },
      b: { x: 48, y: groundY, z: i * 24 },
      color: 'rgba(115, 84, 50, 0.34)',
      width: 1.4,
    });
  }

  // Fibrous / tap root system when enabled
  if (showRoots) {
    const rootCount = 6;
    const rootDepth = 34 * Math.min(1.1, g + 0.2);
    for (let r = 0; r < rootCount; r++) {
      const ang = (r / rootCount) * Math.PI * 2 + 0.4;
      const rx = Math.cos(ang) * 20 * g;
      const rz = Math.sin(ang) * 20 * g;
      segments.push({
        a: { x: 0, y: groundY, z: 0 },
        b: { x: rx * 0.5, y: groundY - rootDepth * 0.55, z: rz * 0.5 },
        color: '#92400e',
        width: 2.2,
      });
      segments.push({
        a: { x: rx * 0.5, y: groundY - rootDepth * 0.55, z: rz * 0.5 },
        b: { x: rx, y: groundY - rootDepth, z: rz },
        color: '#b45309',
        width: 1.4,
      });
    }
  }

  const arch = spec.archetype;

  if (arch === 'clump-grain') {
    const tillers = stage === 0 ? 3 : 7;
    const h = 110 * g;
    const bladeCol = stage === 3 ? '#84cc16' : spec.leafColor;
    for (let i = 0; i < tillers; i++) {
      const ang = (i / tillers) * Math.PI * 2;
      const spread = stage === 0 ? 5 : 15;
      const mx = Math.cos(ang) * spread;
      const mz = Math.sin(ang) * spread;
      const tx = Math.cos(ang) * (spread + 12);
      const tz = Math.sin(ang) * (spread + 12);

      segments.push({
        a: { x: mx * 0.3, y: groundY, z: mz * 0.3 },
        b: { x: mx, y: groundY + h * 0.6, z: mz },
        color: spec.stemColor,
        width: 3.2,
      });
      segments.push({
        a: { x: mx, y: groundY + h * 0.6, z: mz },
        b: { x: tx, y: groundY + h, z: tz },
        color: bladeCol,
        width: 2.5,
      });
      segments.push({
        a: { x: mx, y: groundY + h * 0.52, z: mz },
        b: { x: tx * 1.45, y: groundY + h * 0.65, z: tz * 1.45 },
        color: spec.leafColor,
        width: 2.1,
      });

      if (stage >= 2) {
        const droop = spec.id === 'wheat' ? 6 : stage === 3 ? -14 : -4;
        const px = tx + Math.cos(ang) * (spec.id === 'wheat' ? 4 : 13);
        const pz = tz + Math.sin(ang) * (spec.id === 'wheat' ? 4 : 13);
        const py = groundY + h + droop;
        const col = stage === 3 ? spec.harvestColor : spec.flowerColor;
        segments.push({ a: { x: tx, y: groundY + h, z: tz }, b: { x: px, y: py, z: pz }, color: col, width: 3 });
        for (let k = 0; k < 3; k++) {
          const f = 0.35 + k * 0.3;
          spheres.push({
            p: {
              x: tx + (px - tx) * f,
              y: groundY + h + (py - (groundY + h)) * f,
              z: tz + (pz - tz) * f,
            },
            r: stage === 3 ? 3.8 : 2.8,
            color: col,
          });
        }
      }
    }
  } else if (arch === 'stalk-fibre' || arch === 'cane') {
    const stalks = arch === 'cane' ? (stage === 0 ? 2 : 4) : stage === 0 ? 2 : 3;
    const h = 132 * g;
    for (let s = 0; s < stalks; s++) {
      const ox = (s - (stalks - 1) / 2) * 16;
      const oz = (s % 2 === 0 ? 1 : -1) * 7;
      const sCol = stage === 3 && arch === 'cane' ? spec.harvestColor : spec.stemColor;
      segments.push({
        a: { x: ox, y: groundY, z: oz },
        b: { x: ox, y: groundY + h, z: oz },
        color: sCol,
        width: arch === 'cane' ? 5.6 : 4.0,
      });
      const nodes = stage === 0 ? 2 : 5;
      for (let lv = 1; lv <= nodes; lv++) {
        const ly = groundY + (h * lv) / (nodes + 0.6);
        const ang = lv * 1.5 + s;
        const reach = arch === 'cane' ? 30 : 20;
        segments.push({
          a: { x: ox, y: ly, z: oz },
          b: { x: ox + Math.cos(ang) * reach, y: ly + (arch === 'cane' ? -6 : 5), z: oz + Math.sin(ang) * reach },
          color: spec.leafColor,
          width: 2.8,
        });
        if (stage >= 2 && arch !== 'cane' && lv >= 3) {
          spheres.push({
            p: { x: ox + Math.cos(ang) * 5, y: ly + 3, z: oz + Math.sin(ang) * 5 },
            r: stage === 3 ? 4.8 : 3.8,
            color: stage === 3 ? spec.harvestColor : spec.flowerColor,
          });
        }
      }
    }
  } else if (arch === 'maize' || arch === 'sunflower') {
    const h = 132 * g;
    segments.push({ a: { x: 0, y: groundY, z: 0 }, b: { x: 0, y: groundY + h, z: 0 }, color: spec.stemColor, width: 6 });
    const leaves = stage === 0 ? 3 : 6;
    for (let i = 0; i < leaves; i++) {
      const ly = groundY + (h * (i + 1)) / (leaves + 1.2);
      const ang = i * 2.1;
      const lx = Math.cos(ang) * 34 * Math.min(1, g);
      const lz = Math.sin(ang) * 34 * Math.min(1, g);
      segments.push({ a: { x: 0, y: ly, z: 0 }, b: { x: lx, y: ly + 8, z: lz }, color: spec.leafColor, width: 3.5 });
    }
    if (stage >= 2) {
      if (arch === 'sunflower') {
        const topY = groundY + h + 4;
        for (let p = 0; p < 12; p++) {
          const ang = (p / 12) * Math.PI * 2;
          spheres.push({
            p: { x: Math.cos(ang) * 14, y: topY + Math.sin(ang) * 10, z: 6 },
            r: 4.5,
            color: spec.flowerColor,
          });
        }
        spheres.push({
          p: { x: 0, y: topY, z: 7 },
          r: 10,
          color: stage === 3 ? spec.harvestColor : '#78350f',
        });
      } else {
        for (let t = 0; t < 4; t++) {
          const ang = (t / 4) * Math.PI * 2;
          segments.push({
            a: { x: 0, y: groundY + h, z: 0 },
            b: { x: Math.cos(ang) * 14, y: groundY + h + 16, z: Math.sin(ang) * 14 },
            color: spec.flowerColor,
            width: 2.2,
          });
        }
        const cobCol = stage === 3 ? spec.harvestColor : '#84cc16';
        spheres.push({ p: { x: 10, y: groundY + h * 0.54, z: 6 }, r: 7.5, color: cobCol });
        spheres.push({ p: { x: -10, y: groundY + h * 0.64, z: -6 }, r: 7.5, color: cobCol });
      }
    }
  } else if (arch === 'umbel-oilseed' || arch === 'pod-bush') {
    const h = 105 * g;
    segments.push({
      a: { x: 0, y: groundY, z: 0 },
      b: { x: 0, y: groundY + h * 0.55, z: 0 },
      color: spec.stemColor,
      width: 4.2,
    });
    const branches = stage === 0 ? 3 : 6;
    for (let b = 0; b < branches; b++) {
      const ang = (b / branches) * Math.PI * 2;
      const bx = Math.cos(ang) * 26 * Math.min(1, g + 0.15);
      const bz = Math.sin(ang) * 26 * Math.min(1, g + 0.15);
      const by = groundY + h * (0.72 + (b % 2) * 0.16);
      segments.push({
        a: { x: 0, y: groundY + h * 0.38, z: 0 },
        b: { x: bx, y: by, z: bz },
        color: spec.stemColor,
        width: 2.6,
      });
      spheres.push({ p: { x: bx * 0.75, y: by - 6, z: bz * 0.75 }, r: 6.5, color: spec.leafColor });

      if (stage >= 2) {
        if (stage === 2) {
          spheres.push({ p: { x: bx, y: by + 4, z: bz }, r: 5.0, color: spec.flowerColor });
        } else {
          // Hanging pods / siliqua capsules
          segments.push({
            a: { x: bx, y: by, z: bz },
            b: { x: bx * 1.05, y: by - 12, z: bz * 1.05 },
            color: spec.harvestColor,
            width: 3.4,
          });
        }
      }
    }
  } else if (arch === 'tuber-root' || arch === 'bulb-allium') {
    const h = 95 * g;
    if (arch === 'bulb-allium') {
      const blades = stage === 0 ? 3 : 7;
      for (let i = 0; i < blades; i++) {
        const ang = (i / blades) * Math.PI * 2;
        segments.push({
          a: { x: 0, y: groundY, z: 0 },
          b: { x: Math.cos(ang) * 18, y: groundY + h, z: Math.sin(ang) * 18 },
          color: spec.leafColor,
          width: 3.4,
        });
      }
      // Subterranean bulb swelling with stage
      const bulbR = [4, 7.5, 10.5, 13.5][stage] ?? 10;
      spheres.push({ p: { x: 0, y: groundY - bulbR * 0.65, z: 0 }, r: bulbR, color: spec.harvestColor });
    } else {
      // Leafy haulm + underground stolon tubers/pods
      const stems = stage === 0 ? 2 : 5;
      for (let i = 0; i < stems; i++) {
        const ang = (i / stems) * Math.PI * 2;
        const sx = Math.cos(ang) * 22 * g;
        const sz = Math.sin(ang) * 22 * g;
        segments.push({
          a: { x: 0, y: groundY, z: 0 },
          b: { x: sx, y: groundY + h * 0.85, z: sz },
          color: spec.stemColor,
          width: 3.2,
        });
        spheres.push({ p: { x: sx, y: groundY + h * 0.88, z: sz }, r: 8.5 * Math.min(1, g + 0.2), color: spec.leafColor });
        if (stage === 2) {
          spheres.push({ p: { x: sx * 0.8, y: groundY + h, z: sz * 0.8 }, r: 3.8, color: spec.flowerColor });
        }
      }
      if (stage >= 1) {
        const tubers = stage + 2;
        for (let t = 0; t < tubers; t++) {
          const ang = (t / tubers) * Math.PI * 2 + 0.3;
          const tr = stage === 3 ? 6.8 : stage === 2 ? 5.0 : 3.2;
          spheres.push({
            p: { x: Math.cos(ang) * 15, y: groundY - 12 - (t % 2) * 5, z: Math.sin(ang) * 15 },
            r: tr,
            color: spec.harvestColor,
          });
        }
      }
    }
  } else if (arch === 'rosette-head') {
    const outer = stage === 0 ? 4 : 8;
    for (let i = 0; i < outer; i++) {
      const ang = (i / outer) * Math.PI * 2;
      const r = 28 * Math.min(1.1, g + 0.25);
      spheres.push({
        p: { x: Math.cos(ang) * r, y: groundY + 12, z: Math.sin(ang) * r },
        r: 11 * Math.min(1, g + 0.25),
        color: spec.leafColor,
      });
    }
    if (stage >= 2) {
      spheres.push({
        p: { x: 0, y: groundY + 16, z: 0 },
        r: stage === 3 ? 15 : 9.5,
        color: spec.harvestColor,
      });
    }
  } else if (arch === 'trellis-vine') {
    // Bamboo macha posts + overhead vine + hanging fruits/pods
    const machaH = groundY + 92;
    for (const px of [-32, 32]) {
      for (const pz of [-24, 24]) {
        segments.push({ a: { x: px, y: groundY, z: pz }, b: { x: px, y: machaH, z: pz }, color: '#a16207', width: 2.2 });
      }
    }
    segments.push({ a: { x: -32, y: machaH, z: -24 }, b: { x: 32, y: machaH, z: -24 }, color: '#ca8a04', width: 1.8 });
    segments.push({ a: { x: -32, y: machaH, z: 24 }, b: { x: 32, y: machaH, z: 24 }, color: '#ca8a04', width: 1.8 });

    const climbY = groundY + Math.min(92, 115 * g);
    segments.push({ a: { x: 0, y: groundY, z: 0 }, b: { x: 0, y: climbY, z: 0 }, color: spec.stemColor, width: 3.5 });

    if (stage >= 1) {
      const pads = stage === 1 ? 4 : 8;
      for (let i = 0; i < pads; i++) {
        const ang = (i / pads) * Math.PI * 2;
        const vx = Math.cos(ang) * 22 * Math.min(1, g);
        const vz = Math.sin(ang) * 18 * Math.min(1, g);
        spheres.push({ p: { x: vx, y: machaH + 2, z: vz }, r: 8, color: spec.leafColor });
        if (stage === 2 && i % 2 === 0) {
          spheres.push({ p: { x: vx, y: machaH + 6, z: vz }, r: 4, color: spec.flowerColor });
        }
        if (stage === 3 && i % 2 === 0) {
          segments.push({
            a: { x: vx, y: machaH - 2, z: vz },
            b: { x: vx, y: machaH - 22, z: vz },
            color: spec.harvestColor,
            width: spec.id === 'gourd' ? 6.5 : 4.0,
          });
        }
      }
    }
  } else if (arch === 'banana-palm' || arch === 'papaya-trunk') {
    const h = 118 * g;
    segments.push({
      a: { x: 0, y: groundY, z: 0 },
      b: { x: 0, y: groundY + h, z: 0 },
      color: spec.stemColor,
      width: arch === 'banana-palm' ? 9 : 7,
    });
    const fronds = stage === 0 ? 3 : 6;
    for (let i = 0; i < fronds; i++) {
      const ang = (i / fronds) * Math.PI * 2;
      const len = (arch === 'banana-palm' ? 42 : 32) * Math.min(1, g + 0.15);
      const fx = Math.cos(ang) * len;
      const fz = Math.sin(ang) * len;
      segments.push({
        a: { x: 0, y: groundY + h, z: 0 },
        b: { x: fx, y: groundY + h + 12, z: fz },
        color: spec.leafColor,
        width: arch === 'banana-palm' ? 6.5 : 3.8,
      });
      if (arch === 'papaya-trunk') {
        spheres.push({ p: { x: fx, y: groundY + h + 12, z: fz }, r: 7.5, color: spec.leafColor });
      }
    }
    if (stage >= 2) {
      if (arch === 'banana-palm') {
        segments.push({
          a: { x: 0, y: groundY + h - 4, z: 0 },
          b: { x: 16, y: groundY + h - 28, z: 8 },
          color: spec.stemColor,
          width: 3.5,
        });
        spheres.push({ p: { x: 16, y: groundY + h - 32, z: 8 }, r: 5.5, color: spec.flowerColor });
        if (stage === 3) {
          spheres.push({ p: { x: 12, y: groundY + h - 18, z: 6 }, r: 8, color: spec.harvestColor });
        }
      } else {
        for (let c = 0; c < 5; c++) {
          const ang = (c / 5) * Math.PI * 2;
          spheres.push({
            p: { x: Math.cos(ang) * 7, y: groundY + h - 10 - (c % 2) * 7, z: Math.sin(ang) * 7 },
            r: stage === 3 ? 6.2 : 3.8,
            color: stage === 3 ? spec.harvestColor : spec.flowerColor,
          });
        }
      }
    }
  } else if (arch === 'orchard-tree') {
    const h = 115 * g;
    segments.push({
      a: { x: 0, y: groundY, z: 0 },
      b: { x: 0, y: groundY + h * 0.48, z: 0 },
      color: spec.stemColor,
      width: 8,
    });
    const limbs = 5;
    for (let i = 0; i < limbs; i++) {
      const ang = (i / limbs) * Math.PI * 2;
      const lx = Math.cos(ang) * 26 * Math.min(1, g + 0.1);
      const lz = Math.sin(ang) * 26 * Math.min(1, g + 0.1);
      const ly = groundY + h * 0.85;
      segments.push({
        a: { x: 0, y: groundY + h * 0.45, z: 0 },
        b: { x: lx, y: ly, z: lz },
        color: spec.stemColor,
        width: 4.2,
      });
      spheres.push({ p: { x: lx, y: ly + 6, z: lz }, r: 16 * Math.min(1, g + 0.15), color: spec.leafColor });
      if (stage >= 2) {
        spheres.push({
          p: { x: lx * 1.1, y: ly - 6, z: lz * 1.1 },
          r: stage === 3 ? 6.2 : 4.0,
          color: stage === 3 ? spec.harvestColor : spec.flowerColor,
        });
      }
    }
    spheres.push({ p: { x: 0, y: groundY + h, z: 0 }, r: 18 * Math.min(1, g + 0.15), color: spec.leafColor });
  } else {
    // fruiting-bush (Tomato, Brinjal, Chilli, Tea, Cotton)
    const h = 98 * g;
    segments.push({
      a: { x: 0, y: groundY, z: 0 },
      b: { x: 0, y: groundY + h * 0.45, z: 0 },
      color: spec.stemColor,
      width: 5.5,
    });
    const branches = stage === 0 ? 2 : 5;
    for (let i = 0; i < branches; i++) {
      const ang = (i / branches) * Math.PI * 2;
      const bx = Math.cos(ang) * 26 * Math.min(1, g + 0.1);
      const bz = Math.sin(ang) * 26 * Math.min(1, g + 0.1);
      const by = groundY + h * 0.85;
      segments.push({
        a: { x: 0, y: groundY + h * 0.4, z: 0 },
        b: { x: bx, y: by, z: bz },
        color: spec.stemColor,
        width: 3.2,
      });
      spheres.push({ p: { x: bx, y: by + 4, z: bz }, r: 10 * Math.min(1, g + 0.15), color: spec.leafColor });
      if (stage >= 2) {
        spheres.push({
          p: { x: bx * 0.85, y: by - 5, z: bz * 0.85 },
          r: stage === 3 ? 6.2 : 3.8,
          color: stage === 3 ? spec.harvestColor : spec.flowerColor,
        });
      }
    }
  }

  return { segments, spheres };
}

export function Crop3DViewer({ defaultCrop = 'rice' }: { defaultCrop?: Crop3DId }) {
  const { t, bn } = useLanguage();
  const [cropId, setCropId] = useState<string>(defaultCrop);
  const [category, setCategory] = useState<CropCategory>('All');
  const [search, setSearch] = useState<string>('');
  const [stage, setStage] = useState<number>(3);
  const [showRoots, setShowRoots] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1.05);
  const [canvasOk, setCanvasOk] = useState<boolean>(true);
  const [botanical, setBotanical] = useState<BotanicalApiInfo | null>(null);
  const [loadingApi, setLoadingApi] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef<number>(0.6);
  const pitchRef = useRef<number>(0.28);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    if (CROP_3D_CATALOG.some((c) => c.id === defaultCrop)) {
      setCropId(defaultCrop);
    }
  }, [defaultCrop]);

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CROP_3D_CATALOG.filter((c) => {
      const catOk = category === 'All' || c.category === category;
      const qOk =
        !q ||
        c.en.toLowerCase().includes(q) ||
        c.bn.includes(q) ||
        c.scientific.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, search]);

  const activeCrop = useMemo(
    () => CROP_3D_CATALOG.find((c) => c.id === cropId) ?? CROP_3D_CATALOG[0],
    [cropId]
  );

  // Live Wikipedia + iNaturalist Botanical API enrichment
  useEffect(() => {
    let alive = true;
    setLoadingApi(true);
    fetchBotanicalProfile(activeCrop)
      .then((info) => {
        if (alive) setBotanical(info);
      })
      .finally(() => {
        if (alive) setLoadingApi(false);
      });
    return () => {
      alive = false;
    };
  }, [activeCrop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCanvasOk(false);
      return;
    }

    let rafId = 0;
    const { segments, spheres } = buildCropGeometry(activeCrop, stage, showRoots);

    const draw = () => {
      if (autoRotate && !dragRef.current.active) {
        yawRef.current += 0.011;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f4f8f3');
      grad.addColorStop(0.68, '#e8f0e6');
      grad.addColorStop(1, showRoots ? '#dfd6c7' : '#e4ede2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.56;

      type DrawItem =
        | { kind: 'seg'; depth: number; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
        | { kind: 'sph'; depth: number; x: number; y: number; r: number; color: string };

      const items: DrawItem[] = [];

      for (const s of segments) {
        const pa = project(s.a, yawRef.current, pitchRef.current, zoom, cx, cy);
        const pb = project(s.b, yawRef.current, pitchRef.current, zoom, cx, cy);
        items.push({
          kind: 'seg',
          depth: (pa.depth + pb.depth) / 2,
          x1: pa.sx,
          y1: pa.sy,
          x2: pb.sx,
          y2: pb.sy,
          color: s.color,
          width: s.width * ((pa.scale + pb.scale) / 2),
        });
      }

      for (const sp of spheres) {
        const pp = project(sp.p, yawRef.current, pitchRef.current, zoom, cx, cy);
        items.push({
          kind: 'sph',
          depth: pp.depth,
          x: pp.sx,
          y: pp.sy,
          r: Math.max(1.5, sp.r * pp.scale),
          color: sp.color,
        });
      }

      items.sort((a, b) => b.depth - a.depth);

      for (const it of items) {
        if (it.kind === 'seg') {
          ctx.beginPath();
          ctx.moveTo(it.x1, it.y1);
          ctx.lineTo(it.x2, it.y2);
          ctx.strokeStyle = it.color;
          ctx.lineWidth = Math.max(1, it.width);
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
          ctx.fillStyle = it.color;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [activeCrop, stage, showRoots, autoRotate, zoom]);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
      {/* Top Category + Search Bar */}
      <div className="border-b border-slate-200 bg-[#f6faf4] p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {CROP_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  category === cat.id
                    ? 'bg-[#173e2a] text-white shadow-2xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-emerald-50'
                }`}
              >
                {bn ? cat.bn : cat.en}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                `Search ${CROP_3D_CATALOG.length} crops (e.g. Mango, Lentil)…`,
                `${CROP_3D_CATALOG.length}টি ফসল খুঁজুন (যেমন আম, মসুর, আলু)…`
              )}
              className="w-full rounded-full border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Scrollable 36-Crop Pill Selector */}
        <div className="mt-3 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
          {filteredCrops.map((c) => {
            const active = c.id === activeCrop.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCropId(c.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? 'bg-[#F4C430] text-[#141A17] shadow-2xs'
                    : 'border border-slate-200/80 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: c.harvestColor === '#f8fafc' ? '#16a34a' : c.harvestColor }}
                />
                <span>{bn ? c.bn : c.en}</span>
              </button>
            );
          })}
          {!filteredCrops.length && (
            <span className="py-2 text-xs text-slate-500">
              {t('No crop matched your search.', 'এই নামে কোনো ফসল পাওয়া যায়নি।')}
            </span>
          )}
        </div>
      </div>

      {/* Main 3D Viewport + Live Botanical API Profile */}
      <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
        <div className="border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="relative h-[300px] w-full select-none sm:h-[340px]">
            {canvasOk ? (
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  dragRef.current = { active: true, x: e.clientX, y: e.clientY };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.x;
                  const dy = e.clientY - dragRef.current.y;
                  dragRef.current.x = e.clientX;
                  dragRef.current.y = e.clientY;
                  yawRef.current += dx * 0.012;
                  pitchRef.current = Math.max(-0.5, Math.min(1.0, pitchRef.current + dy * 0.01));
                }}
                onPointerUp={() => {
                  dragRef.current.active = false;
                }}
                onPointerLeave={() => {
                  dragRef.current.active = false;
                }}
                className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-[#f4f8f3] p-6 text-center">
                <p className="text-sm font-bold text-[#141A17]">{bn ? activeCrop.bn : activeCrop.en}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {t('3D preview unavailable on this device.', 'এই ডিভাইসে 3D ভিউ অনুপলব্ধ।')}
                </p>
              </div>
            )}

            {/* Top-Left Active Crop Badge */}
            <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-slate-200/80 bg-white/92 px-3 py-2 shadow-2xs backdrop-blur-sm">
              <p className="text-xs font-extrabold text-[#142b1e]">
                {bn ? activeCrop.bn : activeCrop.en}
              </p>
              <p className="text-[10px] italic text-slate-500">{activeCrop.scientific}</p>
            </div>

            {/* Top-Right Viewport Controls */}
            <div className="absolute right-3 top-3 flex gap-1.5">
              <button
                type="button"
                onClick={() => setShowRoots((v) => !v)}
                title={t('Toggle underground roots/tubers', 'শিকড় ও কন্দ দেখুন')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold shadow-2xs ${
                  showRoots
                    ? 'border-amber-300 bg-amber-100 text-amber-950'
                    : 'border-slate-200 bg-white/90 text-slate-600'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{t('Roots', 'শিকড়')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                title={autoRotate ? 'Pause rotation' : 'Auto rotate'}
                className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-2xs hover:bg-[#F4C430]"
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                title="Zoom in"
                className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-2xs hover:bg-[#F4C430]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                title="Zoom out"
                className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-2xs hover:bg-[#F4C430]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  yawRef.current = 0.6;
                  pitchRef.current = 0.28;
                  setZoom(1.05);
                }}
                title="Reset angle"
                className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-2xs hover:bg-[#F4C430]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-slate-600 shadow-2xs">
              <RotateCw className="h-3 w-3 text-emerald-700" />
              <span>{t('Drag to rotate 360°', 'ঘোরাতে টেনে ধরুন')}</span>
            </div>
          </div>

          {/* 4 Growth Stage Selector */}
          <div className="border-t border-slate-200 bg-white px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t('Growth Stage:', 'বৃদ্ধির ধাপ:')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((st, idx) => (
                  <button
                    key={st.en}
                    type="button"
                    onClick={() => setStage(idx)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                      stage === idx
                        ? 'bg-[#173e2a] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}. {bn ? st.bn : st.en}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {bn ? activeCrop.noteBn : activeCrop.noteEn}
            </p>
          </div>
        </div>

        {/* Right Panel: Live Botanical & Agronomic API Card */}
        <div className="flex flex-col justify-between bg-[#fbfdf9] p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                  <Sprout className="h-3 w-3" />
                  {activeCrop.category}
                </span>
                <h4 className="mt-2 text-lg font-extrabold text-[#142b1e]">
                  {bn ? `${activeCrop.bn} (${activeCrop.en})` : `${activeCrop.en} (${activeCrop.bn})`}
                </h4>
                <p className="text-xs italic text-slate-500">{activeCrop.scientific}</p>
              </div>

              {botanical?.thumbnail && (
                <img
                  src={botanical.thumbnail}
                  alt={activeCrop.en}
                  className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover shadow-2xs"
                />
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-slate-200/80 bg-white p-2.5">
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  {t('BD Season', 'বাংলাদেশে মৌসুম')}
                </span>
                <b className="mt-0.5 block text-[#142b1e]">
                  {bn ? activeCrop.seasonBn : activeCrop.seasonEn}
                </b>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-2.5">
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  {t('Crop Duration', 'জীবনকাল')}
                </span>
                <b className="mt-0.5 block text-[#142b1e]">{activeCrop.durationDays}</b>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3 text-xs leading-relaxed text-slate-600">
              {loadingApi ? (
                <span className="text-slate-400">
                  {t('Loading live botanical encyclopedia…', 'উদ্ভিদতাত্ত্বিক তথ্য লোড হচ্ছে…')}
                </span>
              ) : botanical?.extract ? (
                <p className="line-clamp-4">{botanical.extract}</p>
              ) : (
                <p>{bn ? activeCrop.noteBn : activeCrop.noteEn}</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
            <span>
              {botanical?.observationsCount
                ? `${botanical.observationsCount.toLocaleString()} iNaturalist field records`
                : botanical?.source ?? 'Botanical Atlas'}
            </span>
            {botanical?.pageUrl && (
              <a
                href={botanical.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-800 hover:underline"
              >
                <span>{t('Read more', 'বিস্তারিত')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
