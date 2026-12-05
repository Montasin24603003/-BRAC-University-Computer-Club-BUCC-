import { useEffect, useRef, useState } from 'react';
import { RotateCw, Pause, Play, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export type Crop3DId = 'rice' | 'jute' | 'maize' | 'vegetable' | 'wheat' | 'mustard' | 'potato' | 'mango' | 'tea';

interface Crop3DMeta {
  id: Crop3DId;
  en: string;
  bn: string;
  season: string;
  noteEn: string;
  noteBn: string;
}

export const CROP_3D_LIST: Crop3DMeta[] = [
  {
    id: 'rice',
    en: 'Rice (Boro / Aman)',
    bn: 'ধান (বোরো / আমন)',
    season: 'Rabi · Kharif-2',
    noteEn: 'Tillering clumps, drooping panicles at grain filling, and golden harvest heads.',
    noteBn: 'কুশি গজানো, থোড় ও ধানের শীষ পাকার চারটি ধাপ ঘুরিয়ে দেখুন।',
  },
  {
    id: 'jute',
    en: 'Jute (Tossa / White)',
    bn: 'পাট (তোষা / দেশি)',
    season: 'Kharif-1',
    noteEn: 'Tall slender fibre stalks with serrated leaves and seed capsules at maturity.',
    noteBn: 'লম্বা পাট গাছ, পাতা ও পরিপক্ব ফলের ত্রিমাত্রিক গঠন দেখুন।',
  },
  {
    id: 'maize',
    en: 'Maize (Hybrid)',
    bn: 'ভুট্টা (হাইব্রিড)',
    season: 'Rabi · Kharif-1',
    noteEn: 'Sturdy stalk, broad arching leaves, top tassel, and golden-husked cobs.',
    noteBn: 'মজবুত কাণ্ড, চওড়া পাতা, মোচা ও ফুলের ত্রিমাত্রিক রূপ।',
  },
  {
    id: 'vegetable',
    en: 'Vegetables (Tomato / Brinjal)',
    bn: 'সবজি (টমেটো / বেগুন)',
    season: 'Rabi · Year-round',
    noteEn: 'Branched canopy with blossoms and ripening fruits on raised bed soil.',
    noteBn: 'ডালপালা, ফুল ও ফল ধরার ধাপসহ সবজি গাছের ত্রিমাত্রিক দৃশ্য।',
  },
  { id: 'wheat', en: 'Wheat', bn: 'গম', season: 'Rabi', noteEn: 'Upright cereal stems, narrow leaves, and mature grain ears.', noteBn: 'সোজা কাণ্ড, সরু পাতা ও পরিপক্ব শস্যের শীষ দেখুন।' },
  { id: 'mustard', en: 'Mustard', bn: 'সরিষা', season: 'Rabi', noteEn: 'Branching stems with yellow flowers and seed pods at maturity.', noteBn: 'শাখা-প্রশাখা, হলুদ ফুল ও পরিপক্ব শুঁটি দেখুন।' },
  { id: 'potato', en: 'Potato', bn: 'আলু', season: 'Rabi', noteEn: 'Leaf canopy above the ridge with tubers developing below ground.', noteBn: 'মাটির উপরের পাতা ও নিচে গঠিত আলুর কন্দ দেখুন।' },
  { id: 'mango', en: 'Mango', bn: 'আম', season: 'Perennial · Fruit season', noteEn: 'A small orchard tree with a leafy crown and ripening fruit.', noteBn: 'পাতাভরা মুকুট ও পাকা ফলসহ আমগাছের মডেল দেখুন।' },
  { id: 'tea', en: 'Tea', bn: 'চা', season: 'Perennial · Sylhet', noteEn: 'Compact tea bush with tender top shoots ready for plucking.', noteBn: 'কচি কুঁড়িসহ ছাঁটাই করা চা-গাছের গঠন দেখুন।' },
];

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

function project(p: Vec3, yaw: number, pitch: number, zoom: number, cx: number, cy: number) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  const persp = 420 / (420 + z2 * 1.1);
  return {
    sx: cx + x1 * zoom * persp,
    sy: cy - y2 * zoom * persp,
    depth: z2,
    scale: zoom * persp,
  };
}

function buildCropGeometry(crop: Crop3DId, stage: number): { segments: Segment3D[]; spheres: Sphere3D[] } {
  const segments: Segment3D[] = [];
  const spheres: Sphere3D[] = [];
  const growth = [0.38, 0.68, 0.9, 1.0][stage] ?? 1.0;

  // Soil bed base grid
  for (let i = -2; i <= 2; i++) {
    segments.push({
      a: { x: i * 24, y: -60, z: -48 },
      b: { x: i * 24, y: -60, z: 48 },
      color: 'rgba(120, 88, 52, 0.35)',
      width: 1.5,
    });
    segments.push({
      a: { x: -48, y: -60, z: i * 24 },
      b: { x: 48, y: -60, z: i * 24 },
      color: 'rgba(120, 88, 52, 0.35)',
      width: 1.5,
    });
  }

  if (crop === 'rice') {
    const tillers = stage === 0 ? 3 : 7;
    const h = 115 * growth;
    const leafCol = stage === 3 ? '#84cc16' : '#15803d';
    for (let i = 0; i < tillers; i++) {
      const ang = (i / tillers) * Math.PI * 2;
      const spread = stage === 0 ? 6 : 16;
      const bx = Math.cos(ang) * 5;
      const bz = Math.sin(ang) * 5;
      const mx = Math.cos(ang) * spread;
      const mz = Math.sin(ang) * spread;
      const tx = Math.cos(ang) * (spread + 14);
      const tz = Math.sin(ang) * (spread + 14);

      segments.push({ a: { x: bx, y: -60, z: bz }, b: { x: mx, y: -60 + h * 0.6, z: mz }, color: '#166534', width: 3.5 });
      segments.push({ a: { x: mx, y: -60 + h * 0.6, z: mz }, b: { x: tx, y: -60 + h, z: tz }, color: leafCol, width: 2.6 });
      // Arching blade leaf
      segments.push({
        a: { x: mx, y: -60 + h * 0.55, z: mz },
        b: { x: tx * 1.45, y: -60 + h * 0.65, z: tz * 1.45 },
        color: '#22c55e',
        width: 2.2,
      });

      // Panicles in Flowering / Harvest
      if (stage >= 2) {
        const px = tx + Math.cos(ang) * 12;
        const pz = tz + Math.sin(ang) * 12;
        const py = -60 + h - (stage === 3 ? 16 : 6);
        segments.push({ a: { x: tx, y: -60 + h, z: tz }, b: { x: px, y: py, z: pz }, color: stage === 3 ? '#eab308' : '#a3e635', width: 3 });
        for (let g = 0; g < 3; g++) {
          spheres.push({
            p: {
              x: tx + (px - tx) * (0.35 + g * 0.3),
              y: -60 + h + (py - (-60 + h)) * (0.35 + g * 0.3),
              z: tz + (pz - tz) * (0.35 + g * 0.3),
            },
            r: stage === 3 ? 3.8 : 2.8,
            color: stage === 3 ? '#facc15' : '#bef264',
          });
        }
      }
    }
  } else if (crop === 'jute') {
    const stalks = stage === 0 ? 2 : 3;
    const h = 150 * growth;
    for (let s = 0; s < stalks; s++) {
      const ox = (s - (stalks - 1) / 2) * 18;
      const oz = (s % 2 === 0 ? 1 : -1) * 8;
      const stalkCol = stage === 3 ? '#65a30d' : '#15803d';
      segments.push({ a: { x: ox, y: -60, z: oz }, b: { x: ox, y: -60 + h, z: oz }, color: stalkCol, width: 4.2 });
      const levels = stage === 0 ? 2 : 5;
      for (let lv = 1; lv <= levels; lv++) {
        const ly = -60 + (h * (lv + 0.5)) / (levels + 1);
        const ang = lv * 1.4 + s;
        segments.push({
          a: { x: ox, y: ly, z: oz },
          b: { x: ox + Math.cos(ang) * 20, y: ly + 4, z: oz + Math.sin(ang) * 20 },
          color: '#22c55e',
          width: 2.8,
        });
      }
      if (stage >= 2) {
        spheres.push({
          p: { x: ox, y: -60 + h + 4, z: oz },
          r: stage === 3 ? 5.5 : 4.2,
          color: stage === 3 ? '#ca8a04' : '#fde047',
        });
      }
    }
  } else if (crop === 'maize') {
    const h = 145 * growth;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h, z: 0 }, color: '#166534', width: 6 });
    const leaves = stage === 0 ? 3 : 6;
    for (let i = 0; i < leaves; i++) {
      const ly = -60 + (h * (i + 1)) / (leaves + 1);
      const ang = i * 2.2;
      const lx = Math.cos(ang) * 36 * growth;
      const lz = Math.sin(ang) * 36 * growth;
      segments.push({ a: { x: 0, y: ly, z: 0 }, b: { x: lx, y: ly + 10, z: lz }, color: '#16a34a', width: 3.5 });
      segments.push({ a: { x: lx, y: ly + 10, z: lz }, b: { x: lx * 1.35, y: ly - 6, z: lz * 1.35 }, color: '#22c55e', width: 2.4 });
    }
    // Tassel + Cobs
    if (stage >= 2) {
      for (let t = 0; t < 4; t++) {
        const ang = (t / 4) * Math.PI * 2;
        segments.push({
          a: { x: 0, y: -60 + h, z: 0 },
          b: { x: Math.cos(ang) * 14, y: -60 + h + 18, z: Math.sin(ang) * 14 },
          color: '#eab308',
          width: 2.2,
        });
      }
      const cobCol = stage === 3 ? '#facc15' : '#84cc16';
      spheres.push({ p: { x: 10, y: -60 + h * 0.52, z: 6 }, r: 7.5, color: cobCol });
      spheres.push({ p: { x: -10, y: -60 + h * 0.62, z: -6 }, r: 7.5, color: cobCol });
    }
  } else if (crop === 'wheat') {
    const stalks = stage === 0 ? 3 : 6;
    const h = 132 * growth;
    for (let i = 0; i < stalks; i++) {
      const x = (i - (stalks - 1) / 2) * 13;
      const z = (i % 2) * 10 - 5;
      segments.push({ a: { x, y: -60, z }, b: { x: x + 2, y: -60 + h, z }, color: '#4d7c0f', width: 3 });
      for (let leaf = 1; leaf <= 3; leaf++) {
        const y = -60 + h * leaf * 0.22;
        const dir = leaf % 2 ? 1 : -1;
        segments.push({ a: { x, y, z }, b: { x: x + dir * 25, y: y + 10, z: z + dir * 5 }, color: '#65a30d', width: 2.2 });
      }
      if (stage >= 2) {
        for (let grain = 0; grain < 5; grain++) spheres.push({ p: { x: x + ((grain % 2) ? 3 : -3), y: -60 + h - grain * 5, z }, r: stage === 3 ? 3.8 : 2.8, color: stage === 3 ? '#d6a928' : '#a3b83b' });
      }
    }
  } else if (crop === 'mustard') {
    const h = 110 * growth;
    const branches = stage === 0 ? 2 : 5;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h, z: 0 }, color: '#4d7c0f', width: 4 });
    for (let i = 0; i < branches; i++) {
      const ang = i * Math.PI * 2 / branches;
      const bx = Math.cos(ang) * 34 * growth;
      const bz = Math.sin(ang) * 34 * growth;
      const by = -60 + h * (0.42 + (i % 2) * 0.1);
      segments.push({ a: { x: 0, y: by - 10, z: 0 }, b: { x: bx, y: by, z: bz }, color: '#65a30d', width: 3 });
      spheres.push({ p: { x: bx, y: by + 4, z: bz }, r: stage >= 2 ? 9 : 6, color: stage === 3 ? '#b7a437' : '#facc15' });
      if (stage >= 2) spheres.push({ p: { x: bx * .9, y: by - 15, z: bz * .9 }, r: 3.5, color: '#7c8a22' });
    }
  } else if (crop === 'potato') {
    const h = 75 * growth;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h * .55, z: 0 }, color: '#4d7c0f', width: 5 });
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3;
      const x = Math.cos(ang) * 32 * growth;
      const z = Math.sin(ang) * 32 * growth;
      segments.push({ a: { x: 0, y: -60 + h * .3, z: 0 }, b: { x, y: -60 + h * .8, z }, color: '#65a30d', width: 3 });
      spheres.push({ p: { x, y: -60 + h * .8, z }, r: 10 * growth, color: '#22a447' });
      if (stage >= 2) spheres.push({ p: { x: x * .55, y: -65 - (i % 2) * 4, z: z * .55 }, r: stage === 3 ? 8 : 5, color: '#c49a6c' });
    }
  } else if (crop === 'mango') {
    const h = 104 * growth;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h, z: 0 }, color: '#854d0e', width: 8 });
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3;
      const x = Math.cos(ang) * 37 * growth;
      const z = Math.sin(ang) * 37 * growth;
      segments.push({ a: { x: 0, y: -60 + h * .55, z: 0 }, b: { x, y: -60 + h * .82, z }, color: '#78350f', width: 3 });
      spheres.push({ p: { x, y: -60 + h * .88, z }, r: 17 * growth, color: '#16a34a' });
      if (stage >= 2) spheres.push({ p: { x: x * .78, y: -60 + h * .72, z: z * .78 }, r: 5.5, color: stage === 3 ? '#f59e0b' : '#84cc16' });
    }
  } else if (crop === 'tea') {
    const h = 77 * growth;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h * .55, z: 0 }, color: '#854d0e', width: 5 });
    for (let i = 0; i < 9; i++) {
      const ang = i * Math.PI * 2 / 9;
      const x = Math.cos(ang) * 37 * growth;
      const z = Math.sin(ang) * 37 * growth;
      const y = -60 + h * (.45 + (i % 3) * .13);
      segments.push({ a: { x: 0, y, z: 0 }, b: { x, y: y + 12, z }, color: '#15803d', width: 2.5 });
      spheres.push({ p: { x, y: y + 14, z }, r: 12 * growth, color: '#22a447' });
      if (stage >= 2) spheres.push({ p: { x: x * .8, y: y + 24, z: z * .8 }, r: 3.5, color: '#bef264' });
    }
  } else {
    // Vegetable bush (Tomato / Brinjal)
    const h = 95 * growth;
    segments.push({ a: { x: 0, y: -60, z: 0 }, b: { x: 0, y: -60 + h * 0.45, z: 0 }, color: '#166534', width: 5.5 });
    const branches = stage === 0 ? 2 : 5;
    for (let i = 0; i < branches; i++) {
      const ang = (i / branches) * Math.PI * 2;
      const bx = Math.cos(ang) * 28 * growth;
      const bz = Math.sin(ang) * 28 * growth;
      const by = -60 + h * 0.85;
      segments.push({ a: { x: 0, y: -60 + h * 0.4, z: 0 }, b: { x: bx, y: by, z: bz }, color: '#15803d', width: 3.4 });
      spheres.push({ p: { x: bx, y: by + 4, z: bz }, r: 10 * growth, color: '#22c55e' });
      if (stage >= 2) {
        spheres.push({
          p: { x: bx * 0.85, y: by - 4, z: bz * 0.85 },
          r: stage === 3 ? 6.5 : 3.8,
          color: stage === 3 ? '#ef4444' : '#fde047',
        });
      }
    }
  }

  return { segments, spheres };
}

export function Crop3DViewer({ defaultCrop = 'rice' }: { defaultCrop?: Crop3DId }) {
  const { t, bn } = useLanguage();
  const [cropId, setCropId] = useState<Crop3DId>(defaultCrop);
  const [stage, setStage] = useState<number>(2);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1.05);
  const [canvasOk, setCanvasOk] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef<number>(0.6);
  const pitchRef = useRef<number>(0.32);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    setCropId(defaultCrop);
  }, [defaultCrop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCanvasOk(false);
      return;
    }

    let rafId = 0;
    const { segments, spheres } = buildCropGeometry(cropId, stage);

    const draw = () => {
      if (autoRotate && !dragRef.current.active) {
        yawRef.current += 0.012;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Soft studio backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f4f8f3');
      grad.addColorStop(1, '#e7efe6');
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

      // Painter's algorithm (back to front)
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
  }, [cropId, stage, autoRotate, zoom]);

  const activeCrop = CROP_3D_LIST.find((c) => c.id === cropId) ?? CROP_3D_LIST[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F7F8F5] px-4 py-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
            {t('Interactive 3D Crop Model', 'ত্রিমাত্রিক (3D) ফসলের মডেল')}
          </p>
          <h3 className="text-sm font-bold text-[#141A17]">
            {bn ? activeCrop.bn : activeCrop.en}{' '}
            <span className="ml-1 text-xs font-normal text-slate-500">· {activeCrop.season}</span>
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CROP_3D_LIST.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCropId(c.id)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                cropId === c.id
                  ? 'bg-[#173e2a] text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {bn ? c.bn.split(' ')[0] : c.en.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[290px] w-full select-none sm:h-[320px]">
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
              {t('3D preview unavailable on this device — showing stage summary.', 'এই ডিভাইসে 3D ভিউ অনুপলব্ধ।')}
            </p>
          </div>
        )}

        {/* Controls overlay */}
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Pause rotation' : 'Auto rotate'}
            className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-xs hover:bg-[#F4C430]"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            title="Zoom in"
            className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-xs hover:bg-[#F4C430]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            title="Zoom out"
            className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-xs hover:bg-[#F4C430]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              yawRef.current = 0.6;
              pitchRef.current = 0.32;
              setZoom(1.05);
            }}
            title="Reset angle"
            className="rounded-lg border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-xs hover:bg-[#F4C430]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-600 shadow-xs">
          <RotateCw className="h-3 w-3 text-emerald-700" />
          <span>{t('Drag to rotate 360°', 'ঘোরাতে টেনে ধরুন')}</span>
        </div>
      </div>

      {/* Growth Stage Selector */}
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
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  stage === idx
                    ? 'bg-[#F4C430] text-[#141A17]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {bn ? st.bn : st.en}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">{bn ? activeCrop.noteBn : activeCrop.noteEn}</p>
      </div>
    </div>
  );
}
