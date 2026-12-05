import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  RotateCcw,
  Thermometer,
  CloudRain,
  Sun,
  Waves,
  Sprout,
  MapPin,
  ArrowUpRight,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import bdDistrictsGeo from '../data/bd-districts-geo.json';
import bdDistrictsMetaRaw from '../data/bd-districts.json';
import { CROP_GUIDELINES, DIVISION_SOIL_PROFILES } from '../data/agricultureData';
import type { Lang } from '../i18n/translations';
import type { DivisionClimateSnapshot, DivisionId } from '../services/climateApi';

export type ClimateMetricKey =
  | 'tempAnomalyC'
  | 'annualRainfallMm'
  | 'droughtRiskIndex'
  | 'floodRiskIndex';

interface GeoDistrictFeature {
  districtId: string;
  districtName: string;
  districtBn: string;
  divisionId: string;
  divisionName: string;
  divisionBn: string;
  polygons: [number, number][][];
}

interface DistrictPinMeta {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
  lat: string;
  long: string;
}

interface BangladeshMap3DProps {
  divisions: DivisionClimateSnapshot[];
  selectedDivisionId: DivisionId;
  onSelectDivision: (id: DivisionId) => void;
  metric: ClimateMetricKey;
  onChangeMetric: (m: ClimateMetricKey) => void;
  year: number;
  lang: Lang;
  onOpenSoilGuide?: () => void;
}

const CENTER_LON = 90.35;
const CENTER_LAT = 23.68;
const SCALE = 2.15;

function projectLonLat(lon: number, lat: number): [number, number] {
  const x = (lon - CENTER_LON) * SCALE;
  const y = (lat - CENTER_LAT) * SCALE * 1.1;
  return [x, y];
}

function normalizeDivisionId(name: string): DivisionId {
  const n = name.toLowerCase();
  if (n.includes('baris')) return 'barishal';
  if (n.includes('chatt') || n.includes('chitt')) return 'chattogram';
  if (n.includes('dhak')) return 'dhaka';
  if (n.includes('khul')) return 'khulna';
  if (n.includes('mymen')) return 'mymensingh';
  if (n.includes('rajsh')) return 'rajshahi';
  if (n.includes('rangp')) return 'rangpur';
  return 'sylhet';
}

function getMetricColor(
  metric: ClimateMetricKey,
  snapshot: DivisionClimateSnapshot,
  districtSeed: number
): THREE.Color {
  const m = snapshot.metrics;
  const microVar = ((districtSeed % 7) - 3) * 0.025;
  if (metric === 'tempAnomalyC') {
    const t = Math.min(1, Math.max(0, (m.tempAnomalyC + 0.1) / 1.75 + microVar));
    const low = new THREE.Color('#6E9B47');
    const mid = new THREE.Color('#CFA238');
    const hot = new THREE.Color('#C44929');
    return t < 0.55 ? low.lerp(mid, t / 0.55) : mid.lerp(hot, (t - 0.55) / 0.45);
  }
  if (metric === 'annualRainfallMm') {
    const t = Math.min(1, Math.max(0, (m.annualRainfallMm - 1200) / 3200 + microVar));
    return new THREE.Color('#BBD199').lerp(new THREE.Color('#1E6B5A'), t);
  }
  if (metric === 'droughtRiskIndex') {
    const t = Math.min(1, Math.max(0, m.droughtRiskIndex / 100 + microVar));
    return new THREE.Color('#C5DBA3').lerp(new THREE.Color('#B55022'), t);
  }
  const t = Math.min(1, Math.max(0, m.floodRiskIndex / 100 + microVar));
  return new THREE.Color('#B8DAC5').lerp(new THREE.Color('#175863'), t);
}

function getDistrictTerrainHeight(
  metric: ClimateMetricKey,
  snapshot: DivisionClimateSnapshot,
  districtName: string
): number {
  const m = snapshot.metrics;
  // Realistic topographic relief bonus for hilly districts
  const hilly =
    /bandarban|rangamati|khagrachhari|sylhet|moulvibazar|habiganj|cox/i.test(districtName)
      ? 0.28
      : 0;

  if (metric === 'tempAnomalyC') {
    return 0.28 + hilly + Math.max(0, m.tempAnomalyC + 0.2) * 0.65;
  }
  if (metric === 'annualRainfallMm') {
    return 0.25 + hilly + Math.max(0, (m.annualRainfallMm - 1000) / 2200);
  }
  if (metric === 'droughtRiskIndex') {
    return 0.24 + hilly + (m.droughtRiskIndex / 100) * 0.95;
  }
  return 0.24 + hilly + (m.floodRiskIndex / 100) * 0.95;
}

export const BangladeshMap3D: React.FC<BangladeshMap3DProps> = ({
  divisions,
  selectedDivisionId,
  onSelectDivision,
  metric,
  onChangeMetric,
  year,
  lang,
  onOpenSoilGuide,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const districtMeshesRef = useRef<
    { mesh: THREE.Mesh; divisionId: DivisionId; districtName: string; districtBn: string }[]
  >([]);
  const pinMeshesRef = useRef<
    { mesh: THREE.Mesh; divisionId: DivisionId; districtName: string; districtBn: string }[]
  >([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetRotRef = useRef({ x: -0.76, z: 0.14 });
  const currentRotRef = useRef({ x: -0.76, z: 0.14 });
  const targetZoomRef = useRef(12.2);

  const [hoveredDistrict, setHoveredDistrict] = useState<{
    name: string;
    bn: string;
    divisionId: DivisionId;
  } | null>(null);
  const [selectedDistrictName, setSelectedDistrictName] = useState<string | null>(null);

  const selectedDivision =
    divisions.find((d) => d.id === selectedDivisionId) || divisions[0];
  const selectedSoil = DIVISION_SOIL_PROFILES[selectedDivisionId];

  const allDistrictPins = useMemo(() => {
    const raw = (bdDistrictsMetaRaw as { districts: DistrictPinMeta[] }).districts || [];
    const divIdMap: Record<string, DivisionId> = {
      '1': 'barishal',
      '2': 'chattogram',
      '3': 'dhaka',
      '4': 'khulna',
      '5': 'rajshahi',
      '6': 'rangpur',
      '7': 'sylhet',
      '8': 'mymensingh',
    };
    return raw.map((d) => ({
      ...d,
      divKey: divIdMap[d.division_id] || 'dhaka',
    }));
  }, []);

  const divisionDistricts = useMemo(
    () => allDistrictPins.filter((d) => d.divKey === selectedDivisionId),
    [allDistrictPins, selectedDivisionId]
  );

  // Initialize realistic Three.js Bangladesh GeoJSON Map
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 0.4, targetZoomRef.current);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Natural Lighting
    const hemi = new THREE.HemisphereLight(0xf6faef, 0x8b9977, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffdf5, 1.35);
    sun.position.set(7, 11, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xcbe2b5, 0.55);
    rim.position.set(-8, -5, 6);
    scene.add(rim);

    const mapGroup = new THREE.Group();
    mapGroup.rotation.x = currentRotRef.current.x;
    mapGroup.rotation.z = currentRotRef.current.z;
    scene.add(mapGroup);

    // Bay of Bengal & Delta Base Plane
    const seaGeo = new THREE.CircleGeometry(7.8, 72);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0xe2efe8,
      roughness: 0.65,
      metalness: 0.08,
      transparent: true,
      opacity: 0.85,
    });
    const seaPlane = new THREE.Mesh(seaGeo, seaMat);
    seaPlane.position.z = -0.14;
    seaPlane.receiveShadow = true;
    mapGroup.add(seaPlane);

    // Subtle topographic grid ring
    const ringGeo = new THREE.RingGeometry(7.75, 7.82, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xbfd0b4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.z = -0.12;
    mapGroup.add(ring);

    // Build all 64+ real GeoJSON districts
    const geoFeatures = bdDistrictsGeo as GeoDistrictFeature[];
    const builtDistricts: typeof districtMeshesRef.current = [];

    geoFeatures.forEach((feat, fIdx) => {
      const divId = normalizeDivisionId(feat.divisionName);
      const snap = divisions.find((d) => d.id === divId) || divisions[0];
      const baseColor = getMetricColor(metric, snap, fIdx);
      const h = getDistrictTerrainHeight(metric, snap, feat.districtName);

      feat.polygons.forEach((poly) => {
        if (poly.length < 3) return;
        const shape = new THREE.Shape();
        poly.forEach(([lon, lat], idx) => {
          const [x, y] = projectLonLat(lon, lat);
          if (idx === 0) shape.moveTo(x, y);
          else shape.lineTo(x, y);
        });
        shape.closePath();

        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: 1,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.015,
          bevelSegments: 2,
        });

        const mat = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.42,
          metalness: 0.05,
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.scale.z = h;
        mesh.userData = {
          divisionId: divId,
          districtName: feat.districtName,
          districtBn: feat.districtBn,
        };

        // Crisp subtle border line
        const edges = new THREE.EdgesGeometry(geo, 28);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.36,
          })
        );
        mesh.add(line);

        mapGroup.add(mesh);
        builtDistricts.push({
          mesh,
          divisionId: divId,
          districtName: feat.districtName,
          districtBn: feat.districtBn,
        });
      });
    });
    districtMeshesRef.current = builtDistricts;

    // Major Rivers Overlay (Jamuna -> Padma -> Meghna)
    const riverPaths: [number, number][][] = [
      // Jamuna + Padma
      [
        [89.78, 25.95],
        [89.72, 25.12],
        [89.75, 24.35],
        [89.78, 23.82],
        [90.28, 23.45],
        [90.65, 23.22],
        [90.75, 22.65],
      ],
      // Padma West
      [
        [88.15, 24.55],
        [88.78, 24.22],
        [89.38, 23.98],
        [89.78, 23.82],
      ],
      // Meghna
      [
        [91.18, 24.28],
        [90.92, 23.95],
        [90.72, 23.58],
        [90.65, 23.22],
      ],
    ];

    riverPaths.forEach((pts) => {
      const curvePts = pts.map(([lon, lat]) => {
        const [x, y] = projectLonLat(lon, lat);
        return new THREE.Vector3(x, y, 0.72);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.045, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x3ba8c4,
        emissive: 0x1e6b82,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      const riverMesh = new THREE.Mesh(tubeGeo, tubeMat);
      mapGroup.add(riverMesh);
    });

    // Interactive 3D District Pins
    const builtPins: typeof pinMeshesRef.current = [];
    const pinGeo = new THREE.SphereGeometry(0.075, 14, 14);
    allDistrictPins.forEach((pin) => {
      const lon = parseFloat(pin.long);
      const lat = parseFloat(pin.lat);
      if (Number.isNaN(lon) || Number.isNaN(lat)) return;
      const [x, y] = projectLonLat(lon, lat);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x485c11,
        emissiveIntensity: 0.4,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(pinGeo, mat);
      mesh.position.set(x, y, 0.92);
      mesh.userData = {
        divisionId: pin.divKey,
        districtName: pin.name,
        districtBn: pin.bn_name,
      };
      mapGroup.add(mesh);
      builtPins.push({
        mesh,
        divisionId: pin.divKey,
        districtName: pin.name,
        districtBn: pin.bn_name,
      });
    });
    pinMeshesRef.current = builtPins;

    // Raycasting & Orbit Controls
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;

    const getIntersectables = () => [
      ...builtPins.map((p) => p.mesh),
      ...builtDistricts.map((d) => d.mesh),
    ];

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDistance += Math.abs(dx) + Math.abs(dy);
        targetRotRef.current.z += dx * 0.006;
        targetRotRef.current.x = Math.min(
          -0.2,
          Math.max(-1.25, targetRotRef.current.x + dy * 0.006)
        );
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(getIntersectables(), false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          setHoveredDistrict({
            name: ud.districtName,
            bn: ud.districtBn,
            divisionId: ud.divisionId,
          });
          renderer.domElement.style.cursor = 'pointer';
        } else {
          setHoveredDistrict(null);
          renderer.domElement.style.cursor = 'grab';
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(getIntersectables(), false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          onSelectDivision(ud.divisionId as DivisionId);
          setSelectedDistrictName(ud.districtName);
        }
      }
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      currentRotRef.current.x += (targetRotRef.current.x - currentRotRef.current.x) * 0.1;
      currentRotRef.current.z += (targetRotRef.current.z - currentRotRef.current.z) * 0.1;
      mapGroup.rotation.x = currentRotRef.current.x;
      mapGroup.rotation.z = currentRotRef.current.z;
      camera.position.z += (targetZoomRef.current - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  // Update colors, heights, and pins when year, metric, or selected division changes
  useEffect(() => {
    districtMeshesRef.current.forEach((item, idx) => {
      const snap = divisions.find((d) => d.id === item.divisionId) || divisions[0];
      const mat = item.mesh.material as THREE.MeshStandardMaterial;
      mat.color.copy(getMetricColor(metric, snap, idx));

      const isSelectedDiv = item.divisionId === selectedDivisionId;
      const isHovered = hoveredDistrict?.name === item.districtName;
      mat.emissive.setHex(isSelectedDiv ? 0x485c11 : isHovered ? 0x2f3e0b : 0x000000);
      mat.emissiveIntensity = isHovered ? 0.35 : isSelectedDiv ? 0.22 : 0;

      const h = getDistrictTerrainHeight(metric, snap, item.districtName);
      item.mesh.scale.z = isSelectedDiv ? h + 0.16 : h;
    });

    pinMeshesRef.current.forEach((pin) => {
      const isSelectedDiv = pin.divisionId === selectedDivisionId;
      const isSelectedDist = selectedDistrictName === pin.districtName;
      const mat = pin.mesh.material as THREE.MeshStandardMaterial;
      mat.color.setHex(isSelectedDist ? 0xfbbf24 : isSelectedDiv ? 0xffffff : 0xd6e2c8);
      mat.emissive.setHex(isSelectedDist ? 0xd97706 : isSelectedDiv ? 0x485c11 : 0x6b7a5e);
      pin.mesh.scale.setScalar(isSelectedDist ? 1.6 : isSelectedDiv ? 1.25 : 0.7);
      const snap = divisions.find((d) => d.id === pin.divisionId) || divisions[0];
      const h = getDistrictTerrainHeight(metric, snap, pin.districtName);
      pin.mesh.position.z = h + (isSelectedDiv ? 0.24 : 0.08);
    });
  }, [divisions, metric, selectedDivisionId, hoveredDistrict, selectedDistrictName]);

  const metricButtons: { id: ClimateMetricKey; label: string; icon: React.ReactNode }[] = [
    {
      id: 'tempAnomalyC',
      label: lang === 'bn' ? 'তাপমাত্রা' : 'Temp Anomaly',
      icon: <Thermometer className="w-3.5 h-3.5" />,
    },
    {
      id: 'annualRainfallMm',
      label: lang === 'bn' ? 'বৃষ্টিপাত' : 'Rainfall',
      icon: <CloudRain className="w-3.5 h-3.5" />,
    },
    {
      id: 'droughtRiskIndex',
      label: lang === 'bn' ? 'খরা ঝুঁকি' : 'Drought Risk',
      icon: <Sun className="w-3.5 h-3.5" />,
    },
    {
      id: 'floodRiskIndex',
      label: lang === 'bn' ? 'বন্যা ঝুঁকি' : 'Flood Risk',
      icon: <Waves className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: 3D Realistic Map Canvas */}
      <div className="lg:col-span-7 relative h-[480px] sm:h-[580px] rounded-[32px] bg-gradient-to-br from-[#F4F8EF] via-white to-[#E5F0E2] border border-[#DCE5D0] overflow-hidden shadow-sm">
        <div ref={containerRef} className="w-full h-full" />

        {/* Metric Switcher */}
        <div className="absolute top-4 left-4 right-4 sm:right-auto flex flex-wrap items-center gap-1 liquid-glass-pill rounded-2xl sm:rounded-full p-1.5">
          {metricButtons.map((btn) => {
            const active = metric === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onChangeMetric(btn.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#485C11] text-white shadow-sm'
                    : 'text-[#3A4336] hover:bg-white/70'
                }`}
              >
                {btn.icon}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        {/* Zoom & Reset Controls */}
        <div className="hidden sm:flex items-center gap-1.5 absolute top-4 right-4">
          <button
            type="button"
            onClick={() => (targetZoomRef.current = Math.max(7.5, targetZoomRef.current - 1.5))}
            className="liquid-glass-pill rounded-full p-2 text-[#3A4336] hover:bg-white transition cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => (targetZoomRef.current = Math.min(16, targetZoomRef.current + 1.5))}
            className="liquid-glass-pill rounded-full p-2 text-[#3A4336] hover:bg-white transition cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              targetRotRef.current = { x: -0.76, z: 0.14 };
              targetZoomRef.current = 12.2;
            }}
            className="liquid-glass-pill rounded-full px-3 py-2 text-xs font-medium text-[#3A4336] hover:bg-white transition cursor-pointer inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Hover District Tooltip */}
        {hoveredDistrict && (
          <div className="absolute bottom-4 left-4 liquid-glass-pill rounded-full px-4 py-2 text-xs font-medium text-[#141A13] pointer-events-none flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#485C11]" />
            <span>
              {hoveredDistrict.bn} · {hoveredDistrict.name}
            </span>
          </div>
        )}

        {/* Map Legend */}
        <div className="absolute bottom-4 right-4 liquid-glass-pill rounded-full px-3.5 py-1.5 text-[11px] text-[#3A4336] hidden sm:block">
          {lang === 'bn'
            ? 'বিভাগ বা জেলায় ক্লিক করুন · ঘুরাতে ড্র্যাগ করুন'
            : 'Click any division or district · Drag to orbit'}
        </div>
      </div>

      {/* Right: Clicked Division Soil Quality, Districts & Climate Inspector */}
      <div className="lg:col-span-5 rounded-[32px] border border-[#DCE5D0] bg-[#FAFDF7] p-6 sm:p-7 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#485C11]">
                {lang === 'bn' ? `বিভাগ ও মাটি · ${year}` : `Division & Soil · ${year}`}
              </span>
              <h3 className="font-serif text-3xl text-[#141A13] mt-0.5">
                {lang === 'bn' ? selectedDivision.bnName : selectedDivision.name}
                <span className="text-sm font-sans text-[#616B5D] font-normal ml-2">
                  ({lang === 'bn' ? selectedDivision.name : selectedDivision.bnName})
                </span>
              </h3>
            </div>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#DFECC6] text-[#2F3E0B] shrink-0">
              pH {selectedSoil.ph}
            </span>
          </div>

          {/* Climate Quick Grid */}
          <div className="grid grid-cols-2 gap-2.5 mb-5 text-xs">
            <div className="rounded-2xl bg-white p-3 border border-[#E6EAE2]">
              <div className="text-[#616B5D]">{lang === 'bn' ? 'গড় তাপমাত্রা' : 'Avg Temp'}</div>
              <div className="font-mono text-sm font-semibold text-[#141A13] mt-0.5">
                {selectedDivision.metrics.avgTempC}°C{' '}
                <span className="text-[#B85324] text-[11px]">
                  (+{selectedDivision.metrics.tempAnomalyC}°C)
                </span>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3 border border-[#E6EAE2]">
              <div className="text-[#616B5D]">{lang === 'bn' ? 'বৃষ্টিপাত' : 'Rainfall'}</div>
              <div className="font-mono text-sm font-semibold text-[#141A13] mt-0.5">
                {selectedDivision.metrics.annualRainfallMm} mm
              </div>
            </div>
          </div>

          {/* Soil Quality Section */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-4 mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#485C11] uppercase tracking-wider">
                {lang === 'bn' ? 'মাটির গুণাগুণ' : 'Soil Quality'}
              </span>
              <span className="text-[11px] font-mono text-[#616B5D]">
                {selectedSoil.salinityDsM}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#141A13] mb-3">
              {selectedSoil.soilType[lang]}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-[#F5F9EE] p-2">
                <div className="text-[10px] text-[#616B5D]">N</div>
                <div className="font-mono font-semibold text-[#485C11]">
                  {selectedSoil.nitrogenPct}%
                </div>
              </div>
              <div className="rounded-xl bg-[#F5F9EE] p-2">
                <div className="text-[10px] text-[#616B5D]">P</div>
                <div className="font-mono font-semibold text-[#485C11]">
                  {selectedSoil.phosphorusPct}%
                </div>
              </div>
              <div className="rounded-xl bg-[#F5F9EE] p-2">
                <div className="text-[10px] text-[#616B5D]">K</div>
                <div className="font-mono font-semibold text-[#485C11]">
                  {selectedSoil.potassiumPct}%
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#F0F3EC] flex flex-wrap gap-1.5">
              {selectedSoil.recommendedCrops.map((cId) => {
                const crop = CROP_GUIDELINES[cId];
                return (
                  <span
                    key={cId}
                    className="inline-flex items-center gap-1 text-[11px] bg-[#FAFDF7] border border-[#E2E9DA] px-2.5 py-1 rounded-full text-[#141A13]"
                  >
                    <span>{crop.emoji}</span>
                    <span>{crop.name[lang]}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Districts inside this Division */}
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#616B5D] mb-2">
              {lang === 'bn'
                ? `জেলার তালিকা (${divisionDistricts.length}টি জেলা)`
                : `Districts in ${selectedDivision.name} (${divisionDistricts.length})`}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {divisionDistricts.map((dist) => {
                const active = selectedDistrictName === dist.name;
                return (
                  <button
                    key={dist.id}
                    type="button"
                    onClick={() => setSelectedDistrictName(dist.name)}
                    className={`px-2.5 py-1 rounded-full text-[11px] transition cursor-pointer ${
                      active
                        ? 'bg-[#485C11] text-white'
                        : 'bg-white border border-[#E2E9DA] text-[#3A4336] hover:bg-[#DFECC6]'
                    }`}
                  >
                    {lang === 'bn' ? dist.bn_name : dist.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {onOpenSoilGuide && (
          <button
            type="button"
            onClick={onOpenSoilGuide}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#485C11] hover:bg-[#37470C] text-white text-xs sm:text-sm font-medium px-5 py-3 transition shadow-sm cursor-pointer"
          >
            <Sprout className="w-4 h-4" />
            {lang === 'bn'
              ? `${selectedDivision.bnName} বিভাগের সম্পূর্ণ ফসল নির্দেশিকা দেখুন`
              : `Open Full Soil & Crop Guide for ${selectedDivision.name}`}
            <ArrowUpRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
