import { BANGLADESH_REGIONS } from '../data/bangladeshRegions';
import { RIVER_STATIONS } from '../data/rivers';
import { StationReading } from './riverApi';

export type HazardType =
  | 'Heavy Rain'
  | 'Flash Flood'
  | 'River Flood'
  | 'Cyclone / Storm'
  | 'Coastal Surge / Wave'
  | 'Thunderstorm'
  | 'Heat Wave'
  | 'Cold / Fog Alert'
  | 'Earthquake'
  | 'NASA Satellite Event'
  | 'Dry Spell / Drought';

export type Severity = 'Advisory' | 'Watch' | 'Warning' | 'Severe';

export type AlertSourceId = 'open-meteo' | 'glofas' | 'marine' | 'usgs' | 'nasa-eonet';

export interface ApiSourceStatus {
  id: AlertSourceId;
  nameEn: string;
  nameBn: string;
  ok: boolean;
  count: number;
  updatedAt: string;
}

export interface AlertLocation {
  id: string;
  name: string;
  bnName?: string;
  lat: number;
  lng: number;
  coastal: boolean;
  flashFloodProne: boolean;
}

export interface DisasterAlert {
  id: string;
  source: AlertSourceId;
  sourceLabel: string;
  locationId: string;
  locationName: string;
  lat: number;
  lng: number;
  hazard: HazardType;
  severity: Severity;
  date: string;
  dateLabel: string;
  headline: string;
  headlineBn?: string;
  detail: string;
  detailBn?: string;
  farmerActions: string[];
  farmerActionsBn?: string[];
  signal?: number;
  externalUrl?: string;
}

export interface MarineStation {
  id: string;
  name: string;
  bnName: string;
  lat: number;
  lng: number;
  waveHeightM: number;
  swellHeightM: number;
  max7dWaveM: number;
}

export interface MultiSourceDisasterFeed {
  alerts: DisasterAlert[];
  marineStations: MarineStation[];
  sources: ApiSourceStatus[];
}

const EXTRA_LOCATIONS: AlertLocation[] = [
  { id: 'coxsbazar', name: "Cox's Bazar", bnName: 'কক্সবাজার', lat: 21.43, lng: 91.98, coastal: true, flashFloodProne: false },
  { id: 'kuakata', name: 'Patuakhali (Kuakata)', bnName: 'পটুয়াখালী (কুয়াকাটা)', lat: 21.82, lng: 90.12, coastal: true, flashFloodProne: false },
  { id: 'bhola', name: 'Bhola', bnName: 'ভোলা', lat: 22.69, lng: 90.65, coastal: true, flashFloodProne: false },
  { id: 'satkhira', name: 'Satkhira', bnName: 'সাতক্ষীরা', lat: 22.72, lng: 89.07, coastal: true, flashFloodProne: false },
  { id: 'kurigram', name: 'Kurigram', bnName: 'কুড়িগ্রাম', lat: 25.81, lng: 89.64, coastal: false, flashFloodProne: false },
  { id: 'netrokona', name: 'Netrokona (Haor)', bnName: 'নেত্রকোনা (হাওর)', lat: 24.88, lng: 90.73, coastal: false, flashFloodProne: true },
];

export const ALERT_LOCATIONS: AlertLocation[] = [
  ...BANGLADESH_REGIONS.map((r) => ({
    id: r.id,
    name: r.name,
    bnName: r.bnName,
    lat: r.lat,
    lng: r.lng,
    coastal: r.climateRisk === 'Cyclone' || r.climateRisk === 'Salinity',
    flashFloodProne: r.climateRisk === 'Flash Flood',
  })),
  ...EXTRA_LOCATIONS,
];

const COASTAL_BUOYS = [
  { id: 'cox-marine', name: "Cox's Bazar Coast", bnName: 'কক্সবাজার উপকূল', lat: 21.35, lng: 91.85 },
  { id: 'ctg-marine', name: 'Chattogram Outer Anchorage', bnName: 'চট্টগ্রাম বহির্নোঙর', lat: 22.10, lng: 91.70 },
  { id: 'kuakata-marine', name: 'Kuakata / Payra Coast', bnName: 'কুয়াকাটা / পায়রা উপকূল', lat: 21.70, lng: 90.12 },
  { id: 'mongla-marine', name: 'Sundarbans / Mongla Fairway', bnName: 'সুন্দরবন / মোংলা চ্যানেল', lat: 21.75, lng: 89.55 },
];

export const SEVERITY_RANK: Record<Severity, number> = {
  Advisory: 1,
  Watch: 2,
  Warning: 3,
  Severe: 4,
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  Advisory: '#0284c7',
  Watch: '#d97706',
  Warning: '#ea580c',
  Severe: '#dc2626',
};

const ACTIONS_EN: Record<HazardType, string[]> = {
  'Heavy Rain': [
    'Clear field drains and keep vegetable/rice seedbeds raised.',
    'Postpone top-dressing fertilizer or spraying until heavy rain passes.',
    'Harvest mature crops and store grain on dry raised platforms.',
  ],
  'Flash Flood': [
    'Harvest haor Boro rice at 80% grain maturity if flash flood is forecast.',
    'Move seed stock, fertilizer bags, and livestock to higher ground.',
    'Follow FFWC / union parishad embankment announcements.',
  ],
  'River Flood': [
    'Shift livestock and stored paddy to raised plinths or flood shelters.',
    'Prepare floating/dapog seedbeds for post-flood Aman re-transplanting.',
    'Avoid crossing swollen river channels in overloaded boats.',
  ],
  'Cyclone / Storm': [
    'Harvest ripe crops early and secure grain/fodder in dry rooms.',
    'Stake banana, papaya, and trellis vegetables; shelter livestock.',
    'Follow BMD maritime/river port signals and move to cyclone shelters if advised.',
  ],
  'Coastal Surge / Wave': [
    'Inspect coastal polder sluice gates and shrimp/fish gher dykes.',
    'Protect freshwater irrigation ponds from saline tidal overtopping.',
    'Check BMD port warning bulletins before fishing or cargo launches.',
  ],
  Thunderstorm: [
    'Stop open-field work immediately when thunder or lightning starts.',
    'Never shelter under isolated tall trees or power pylons.',
    'Bring grazing cattle indoors before Kalbaishakhi squalls hit.',
  ],
  'Heat Wave': [
    'Irrigate in early morning or late afternoon to cut evaporation.',
    'Maintain 3–5 cm standing water in flowering rice plots to prevent sterility.',
    'Provide shade and clean cool water for poultry, dairy cattle, and workers.',
  ],
  'Cold / Fog Alert': [
    'Cover Boro rice seedbeds with clear polythene at night; drain cold water each morning.',
    'Scout potato and mustard daily in foggy weather for late blight and aphids.',
    'Keep calves, goats, and poultry chicks protected from cold night drafts.',
  ],
  Earthquake: [
    'Inspect earthen irrigation canals, tube-well platforms, and storage silos after tremors.',
    'Check hill-tract slopes in Sylhet & Chattogram for localized soil cracks or slides.',
    'Keep emergency helpline 999 and 1090 accessible.',
  ],
  'NASA Satellite Event': [
    'Cross-check satellite anomaly location against local BMD & DAE advisories.',
    'Monitor smoke/haze or storm trajectory before scheduling field operations.',
    'Protect harvested crops and open nurseries if storm bands approach.',
  ],
  'Dry Spell / Drought': [
    'Use Alternate Wetting & Drying (AWD) in Boro plots to save 20–25% irrigation water.',
    'Apply straw or water-hyacinth mulch around vegetables, potato, and orchard trees.',
    'Prioritize critical moisture stages (crown-root in wheat, flowering in rice/maize).',
  ],
};

const ACTIONS_BN: Record<HazardType, string[]> = {
  'Heavy Rain': [
    'ক্ষেতের নিষ্কাশন নালা পরিষ্কার রাখুন এবং বীজতলা উঁচু রাখুন।',
    'ভারী বৃষ্টির আগে সার বা বালাইনাশক প্রয়োগ স্থগিত রাখুন।',
    'পাকা ফসল দ্রুত কেটে শুকনো ও উঁচু স্থানে সংরক্ষণ করুন।',
  ],
  'Flash Flood': [
    'আকস্মিক বন্যার আশঙ্কা থাকলে হাওরের বোরো ধান ৮০% পাকলেই কেটে ফেলুন।',
    'বীজ, সার ও গবাদিপশু নিরাপদ উঁচু স্থানে সরিয়ে নিন।',
    'স্থানীয় পানি উন্নয়ন বোর্ড ও কৃষি অফিসের ঘোষণা অনুসরণ করুন।',
  ],
  'River Flood': [
    'গবাদিপশু ও সংরক্ষিত শস্য উঁচু মাচা বা আশ্রয়কেন্দ্রে রাখুন।',
    'বন্যা-পরবর্তী রোপণের জন্য ভাসমান বা দাপোগ বীজতলার প্রস্তুতি রাখুন।',
    'তীব্র স্রোতে ঝুঁকিপূর্ণ নৌযান পারাপার এড়িয়ে চলুন।',
  ],
  'Cyclone / Storm': [
    'ঝড়ের আগেই পরিপক্ব ফসল সংগ্রহ করে নিরাপদ ঘরে তুলুন।',
    'কলা, পেঁপে ও মাচার সবজিতে খুঁটি দিয়ে মজবুত করুন।',
    'আবহাওয়া অধিদপ্তরের সংকেত মেনে চলুন ও প্রয়োজনে আশ্রয়কেন্দ্রে যান।',
  ],
  'Coastal Surge / Wave': [
    'উপকূলীয় বেড়িবাঁধ, স্লুইস গেট এবং মাছের ঘেরের পাড় পরীক্ষা করুন।',
    'মিষ্টি পানির সেচ পুকুরে লোনা পানি প্রবেশ রোধে পাড় উঁচু রাখুন।',
    'সাগর উত্তাল থাকলে মাছ ধরা ও নৌযান চলাচলে সতর্ক থাকুন।',
  ],
  Thunderstorm: [
    'বজ্রপাত শুরু হলে দ্রুত খোলা মাঠ থেকে নিরাপদ পাকা ঘরে আশ্রয় নিন।',
    'খোলা মাঠে একা থাকা বড় গাছ বা বৈদ্যুতিক খুঁটির নিচে দাঁড়াবেন না।',
    'কালবৈশাখীর আগে গবাদিপশু গোয়ালে ফিরিয়ে আনুন।',
  ],
  'Heat Wave': [
    'বাষ্পীভবন কমাতে খুব সকালে বা বিকেলে সেচ দিন।',
    'তীব্র গরমে ধানের ফুল আসার সময় জমিতে ৩–৫ সেমি পানি ধরে রাখুন।',
    'গবাদিপশু ও হাঁস-মুরগির জন্য ছায়া ও ঠান্ডা পানির ব্যবস্থা রাখুন।',
  ],
  'Cold / Fog Alert': [
    'শীতল রাতে বোরো বীজতলা স্বচ্ছ পলিথিন দিয়ে ঢেকে রাখুন এবং সকালে ঠান্ডা পানি বদলে দিন।',
    'ঘন কুয়াশায় আলুর নাবি ধ্বসা (মড়ক) ও সরিষার জাব পোকা প্রতিদিন সকালে পরীক্ষা করুন।',
    'বাছুর, ছাগল ও মুরগির বাচ্চাকে ঠান্ডা বাতাস থেকে সুরক্ষিত রাখুন।',
  ],
  Earthquake: [
    'কম্পনের পর সেচ নালা, গভীর নলকূপের পাটাতন ও শস্য গুদাম পরীক্ষা করুন।',
    'পাহাড়ি ঢালে ফাটল বা ভূমিধসের ঝুঁকি থাকলে সতর্ক থাকুন।',
    'জরুরি প্রয়োজনে ৯৯৯ এবং দুর্যোগ তথ্যের জন্য ১০৯০ নম্বরে যোগাযোগ করুন।',
  ],
  'NASA Satellite Event': [
    'স্যাটেলাইট পর্যবেক্ষণের তথ্য স্থানীয় আবহাওয়া ও কৃষি বুলেটিনের সাথে মিলিয়ে নিন।',
    'ঝড় বা ধোঁয়াশার গতিপথ দেখে মাঠের কাজ পরিকল্পনা করুন।',
    'খোলা জায়গায় রাখা ফসল ও বীজতলা সুরক্ষিত রাখুন।',
  ],
  'Dry Spell / Drought': [
    'বোরো ধানে পর্যায়ক্রমে ভেজানো ও শুকানো (AWD) পদ্ধতিতে সেচ দিয়ে পানি সাশ্রয় করুন।',
    'সবজি, আলু ও ফল গাছের গোড়ায় খড় বা কচুরিপানার মালচিং ব্যবহার করুন।',
    'ফসলের সংবেদনশীল পর্যায়ে (ফুল ও দানা গঠন) অগ্রাধিকার ভিত্তিতে সেচ দিন।',
  ],
};

function dateLabel(iso: string): string {
  const clean = iso.slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  if (clean === today) return 'Today';
  const d = new Date(clean + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return clean;
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
}

function nowTimeStr(): string {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function portSignal(gust: number): number | undefined {
  if (gust >= 118) return 10;
  if (gust >= 89) return 8;
  if (gust >= 62) return 5;
  if (gust >= 51) return 4;
  if (gust >= 40) return 3;
  return undefined;
}

/** 1. Open-Meteo 7-Day Weather + Agro-Meteorological Fog / Dry-Spell Screening */
async function fetchWeatherAlerts(): Promise<{ alerts: DisasterAlert[]; ok: boolean }> {
  try {
    const lats = ALERT_LOCATIONS.map((l) => l.lat).join(',');
    const lngs = ALERT_LOCATIONS.map((l) => l.lng).join(',');
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
      `&daily=precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min,weather_code` +
      `&timezone=Asia%2FDhaka&forecast_days=7`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : [raw];
    const out: DisasterAlert[] = [];

    ALERT_LOCATIONS.forEach((loc, idx) => {
      const d = list[idx]?.daily ?? {};
      const times: string[] = d.time ?? [];
      const days = times.map((t, i) => ({
        date: t,
        rain: Number(d.precipitation_sum?.[i] ?? 0),
        rainProb: Number(d.precipitation_probability_max?.[i] ?? 0),
        gust: Number(d.wind_gusts_10m_max?.[i] ?? 0),
        tMax: Number(d.temperature_2m_max?.[i] ?? 0),
        tMin: Number(d.temperature_2m_min?.[i] ?? 0),
        code: Number(d.weather_code?.[i] ?? 0),
      }));

      let rainDay: (typeof days)[number] | null = null;
      let heatDay: (typeof days)[number] | null = null;
      let coldDay: (typeof days)[number] | null = null;
      let fogDay: (typeof days)[number] | null = null;
      let windDay: (typeof days)[number] | null = null;
      let stormDay: (typeof days)[number] | null = null;

      for (const day of days) {
        if (day.rain >= 35 && (!rainDay || day.rain > rainDay.rain)) rainDay = day;
        if (day.tMax >= 36 && (!heatDay || day.tMax > heatDay.tMax)) heatDay = day;
        if (day.tMin <= 12.5 && (!coldDay || day.tMin < coldDay.tMin)) coldDay = day;
        if ((day.code === 45 || day.code === 48) && !fogDay) fogDay = day;
        if (day.gust >= 42 && (!windDay || day.gust > windDay.gust)) windDay = day;
        if (day.code >= 95 && !stormDay) stormDay = day;
      }

      const add = (
        hazard: HazardType,
        severity: Severity,
        date: string,
        headline: string,
        headlineBn: string,
        detail: string,
        detailBn: string,
        signal?: number
      ) => {
        out.push({
          id: `wx-${loc.id}-${hazard}-${date}`,
          source: 'open-meteo',
          sourceLabel: 'Open-Meteo Forecast API',
          locationId: loc.id,
          locationName: loc.name,
          lat: loc.lat,
          lng: loc.lng,
          hazard,
          severity,
          date,
          dateLabel: dateLabel(date),
          headline,
          headlineBn,
          detail,
          detailBn,
          farmerActions: ACTIONS_EN[hazard],
          farmerActionsBn: ACTIONS_BN[hazard],
          signal,
        });
      };

      if (rainDay) {
        const r = rainDay as (typeof days)[number];
        const sev: Severity = r.rain >= 120 ? 'Severe' : r.rain >= 70 ? 'Warning' : 'Watch';
        add(
          'Heavy Rain',
          sev,
          r.date,
          `${r.rain >= 70 ? 'Very heavy' : 'Heavy'} rainfall forecast (${r.rain.toFixed(0)} mm)`,
          `${r.rain.toFixed(0)} মিমি ভারী বৃষ্টিপাতের পূর্বাভাস`,
          `${r.rain.toFixed(0)} mm rain (${r.rainProb}% probability). Low-lying plots risk waterlogging.`,
          `${r.rainProb}% সম্ভাবনায় ${r.rain.toFixed(0)} মিমি বৃষ্টি। নিচু জমিতে জলাবদ্ধতার ঝুঁকি।`
        );
      }

      if (loc.flashFloodProne && days.length >= 3) {
        let best = 0;
        let bestDate = days[0].date;
        for (let i = 0; i + 2 < days.length; i++) {
          const sum = days[i].rain + days[i + 1].rain + days[i + 2].rain;
          if (sum > best) {
            best = sum;
            bestDate = days[i].date;
          }
        }
        if (best >= 70) {
          add(
            'Flash Flood',
            best >= 160 ? 'Severe' : best >= 110 ? 'Warning' : 'Watch',
            bestDate,
            `Haor / hill flash-flood risk (${best.toFixed(0)} mm in 3 days)`,
            `৩ দিনে ${best.toFixed(0)} মিমি বৃষ্টি — আকস্মিক বন্যার ঝুঁকি`,
            'Cumulative upstream rain can rapidly raise haor and hill-stream levels.',
            'উজানের টানা বৃষ্টিতে হাওর ও পাহাড়ি ছড়ার পানি দ্রুত বাড়তে পারে।'
          );
        }
      }

      if (windDay) {
        const w = windDay as (typeof days)[number];
        const sig = loc.coastal ? portSignal(w.gust) : undefined;
        add(
          'Cyclone / Storm',
          w.gust >= 85 ? 'Severe' : w.gust >= 60 ? 'Warning' : loc.coastal ? 'Watch' : 'Advisory',
          w.gust >= 60 ? w.date : w.date,
          `Strong wind gusts up to ${w.gust.toFixed(0)} km/h`,
          `ঘণ্টায় ${w.gust.toFixed(0)} কিমি বেগে দমকা হাওয়ার পূর্বাভাস`,
          loc.coastal
            ? `Gusty coastal winds forecast.${sig ? ` Indicative port signal ${sig}.` : ''}`
            : 'Gusty winds can lodge tall rice, maize, banana, and jute stalks.',
          loc.coastal
            ? `উপকূলে ঝোড়ো হাওয়ার সম্ভাবনা।${sig ? ` সম্ভাব্য সতর্ক সংকেত ${sig}।` : ''}`
            : 'দমকা বাতাসে ধান, ভুট্টা ও কলা গাছ হেলে পড়ার ঝুঁকি।',
          sig
        );
      }

      if (stormDay) {
        const s = stormDay as (typeof days)[number];
        add(
          'Thunderstorm',
          s.rain >= 30 ? 'Warning' : 'Watch',
          s.date,
          'Thunderstorm & lightning activity forecast',
          'বজ্রঝড় ও বিজলি চমকানোর পূর্বাভাস',
          'Convective storm cells detected in the 7-day forecast; lightning hazard in open fields.',
          'খোলা মাঠে কাজ করার সময় বজ্রপাতের ঝুঁকি রয়েছে।'
        );
      }

      if (heatDay) {
        const h = heatDay as (typeof days)[number];
        add(
          'Heat Wave',
          h.tMax >= 40 ? 'Severe' : h.tMax >= 38 ? 'Warning' : 'Watch',
          h.date,
          `Heat stress outlook (${h.tMax.toFixed(1)}°C max)`,
          `তাপপ্রবাহের পূর্বাভাস (সর্বোচ্চ ${h.tMax.toFixed(1)}°C)`,
          'Elevated daytime heat increases crop evapotranspiration and flowering stress.',
          'অতিরিক্ত তাপে ফসলের বাষ্পীভবন ও ফুল ঝরার ঝুঁকি বাড়ে।'
        );
      }

      const chill = coldDay ?? fogDay;
      if (chill) {
        const c = chill;
        const sev: Severity = c.tMin < 8 ? 'Warning' : c.tMin <= 10.5 ? 'Watch' : 'Advisory';
        add(
          'Cold / Fog Alert',
          sev,
          c.date,
          c.tMin <= 10.5
            ? `Cold night (${c.tMin.toFixed(1)}°C) & morning fog risk`
            : `Cool night (${c.tMin.toFixed(1)}°C) & dense fog / blight advisory`,
          c.tMin <= 10.5
            ? `শৈত্যপ্রবাহ (${c.tMin.toFixed(1)}°C) ও কুয়াশা সতর্কতা`
            : `শীতল রাত (${c.tMin.toFixed(1)}°C) ও কুয়াশাজনিত মড়ক সতর্কতা`,
          'Cool, misty conditions favor potato late blight, mustard aphids, and Boro seedbed chill.',
          'ঠান্ডা ও কুয়াশাচ্ছন্ন আবহাওয়ায় আলুর মড়ক, সরিষার জাব পোকা ও বোরো বীজতলায় কোল্ড ইনজুরির ঝুঁকি থাকে।'
        );
      }

      // 7-day zero-rain dry spell check for drought-prone zones
      const total7dRain = days.reduce((s, x) => s + x.rain, 0);
      const maxT = Math.max(...days.map((x) => x.tMax), 0);
      if (total7dRain < 1.5 && maxT >= 28 && ['rajshahi', 'dinajpur', 'rangpur', 'jashore', 'kushtia'].includes(loc.id)) {
        add(
          'Dry Spell / Drought',
          'Advisory',
          days[0]?.date ?? new Date().toISOString().slice(0, 10),
          `7-day dry spell (${total7dRain.toFixed(1)} mm rain) — moisture conservation advised`,
          `আগামী ৭ দিন বৃষ্টিহীন (${total7dRain.toFixed(1)} মিমি) — সেচ ও রস সংরক্ষণ পরামর্শ`,
          `Minimal rainfall forecast over 7 days with daytime highs near ${maxT.toFixed(0)}°C.`,
          `আগামী ৭ দিনে বৃষ্টির সম্ভাবনা খুবই কম এবং দিনের তাপমাত্রা প্রায় ${maxT.toFixed(0)}°C।`
        );
      }
    });

    return { alerts: out, ok: true };
  } catch {
    return { alerts: [], ok: false };
  }
}

/** 2. Open-Meteo Marine API — Bay of Bengal Coastal Wave & Swell Screening */
async function fetchMarineAlerts(): Promise<{
  alerts: DisasterAlert[];
  stations: MarineStation[];
  ok: boolean;
}> {
  try {
    const lats = COASTAL_BUOYS.map((b) => b.lat).join(',');
    const lngs = COASTAL_BUOYS.map((b) => b.lng).join(',');
    const url =
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lats}&longitude=${lngs}` +
      `&current=wave_height,swell_wave_height&daily=wave_height_max&timezone=Asia%2FDhaka&forecast_days=7`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Marine HTTP ${res.status}`);
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : [raw];

    const stations: MarineStation[] = [];
    const alerts: DisasterAlert[] = [];

    COASTAL_BUOYS.forEach((buoy, idx) => {
      const item = list[idx];
      const wave = Number(item?.current?.wave_height ?? 0.6);
      const swell = Number(item?.current?.swell_wave_height ?? 0.5);
      const dailyMaxes: number[] = (item?.daily?.wave_height_max ?? []).map((v: number | null) => Number(v ?? 0));
      const dailyTimes: string[] = item?.daily?.time ?? [];
      let peakWave = wave;
      let peakDate = new Date().toISOString().slice(0, 10);
      dailyMaxes.forEach((v, i) => {
        if (v > peakWave) {
          peakWave = v;
          peakDate = dailyTimes[i] ?? peakDate;
        }
      });

      stations.push({
        id: buoy.id,
        name: buoy.name,
        bnName: buoy.bnName,
        lat: buoy.lat,
        lng: buoy.lng,
        waveHeightM: Number(wave.toFixed(2)),
        swellHeightM: Number(swell.toFixed(2)),
        max7dWaveM: Number(peakWave.toFixed(2)),
      });

      if (peakWave >= 1.5) {
        const sev: Severity = peakWave >= 3.5 ? 'Severe' : peakWave >= 2.5 ? 'Warning' : 'Watch';
        alerts.push({
          id: `marine-${buoy.id}`,
          source: 'marine',
          sourceLabel: 'Open-Meteo Marine (Bay of Bengal)',
          locationId: buoy.id,
          locationName: buoy.name,
          lat: buoy.lat,
          lng: buoy.lng,
          hazard: 'Coastal Surge / Wave',
          severity: sev,
          date: peakDate,
          dateLabel: dateLabel(peakDate),
          headline: `Bay of Bengal swells up to ${peakWave.toFixed(1)} m near ${buoy.name}`,
          headlineBn: `${buoy.bnName} সংলগ্ন বঙ্গোপসাগরে ${peakWave.toFixed(1)} মিটার উঁচু ঢেউয়ের পূর্বাভাস`,
          detail: `Current wave ${wave.toFixed(1)} m (swell ${swell.toFixed(1)} m); 7-day peak ${peakWave.toFixed(1)} m. Protect coastal polders and saline-sensitive plots.`,
          detailBn: `বর্তমান ঢেউ ${wave.toFixed(1)} মিটার, ৭ দিনের সর্বোচ্চ ${peakWave.toFixed(1)} মিটার। উপকূলীয় বাঁধ ও ঘের সতর্কতায় রাখুন।`,
          farmerActions: ACTIONS_EN['Coastal Surge / Wave'],
          farmerActionsBn: ACTIONS_BN['Coastal Surge / Wave'],
        });
      }
    });

    return { alerts, stations, ok: true };
  } catch {
    return { alerts: [], stations: [], ok: false };
  }
}

/** 3. USGS Earthquake Hazards API — Seismic Events in Bangladesh & Surrounding Faults (Last 45 Days) */
async function fetchUsgsEarthquakes(): Promise<{ alerts: DisasterAlert[]; ok: boolean }> {
  try {
    const start = new Date(Date.now() - 45 * 86400 * 1000).toISOString().slice(0, 10);
    const url =
      `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson` +
      `&starttime=${start}&minlatitude=18&maxlatitude=28&minlongitude=86&maxlongitude=95&minmagnitude=3.5&limit=8`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`USGS HTTP ${res.status}`);
    const data = await res.json();
    const features: Array<{
      id: string;
      properties?: { mag?: number; place?: string; time?: number; url?: string };
      geometry?: { coordinates?: number[] };
    }> = data?.features ?? [];

    const alerts: DisasterAlert[] = features.map((f) => {
      const mag = Number(f.properties?.mag ?? 4.0);
      const place = f.properties?.place ?? 'Bangladesh-India-Myanmar Region';
      const ts = f.properties?.time ? new Date(f.properties.time).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
      const lng = Number(f.geometry?.coordinates?.[0] ?? 91.8);
      const lat = Number(f.geometry?.coordinates?.[1] ?? 24.5);
      const sev: Severity = mag >= 5.5 ? 'Severe' : mag >= 4.8 ? 'Warning' : mag >= 4.2 ? 'Watch' : 'Advisory';

      return {
        id: `usgs-${f.id}`,
        source: 'usgs',
        sourceLabel: 'USGS Earthquake Hazards API',
        locationId: f.id,
        locationName: place,
        lat,
        lng,
        hazard: 'Earthquake',
        severity: sev,
        date: ts,
        dateLabel: dateLabel(ts),
        headline: `M ${mag.toFixed(1)} seismic event recorded — ${place}`,
        headlineBn: `রিখটার স্কেলে ${mag.toFixed(1)} মাত্রার ভূমিকম্প — ${place}`,
        detail: `Recorded by USGS seismic network (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E). Check earthen irrigation embankments and tube-well fittings if felt locally.`,
        detailBn: `মার্কিন ভূতাত্ত্বিক জরিপ সংস্থা (USGS) কর্তৃক রেকর্ডকৃত (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)। অনুভূত হলে সেচ নালা ও টিউবওয়েল পরীক্ষা করুন।`,
        farmerActions: ACTIONS_EN.Earthquake,
        farmerActionsBn: ACTIONS_BN.Earthquake,
        externalUrl: f.properties?.url,
      };
    });

    return { alerts, ok: true };
  } catch {
    return { alerts: [], ok: false };
  }
}

/** 4. NASA EONET v3 Satellite Natural Events API — South Asia & Bay of Bengal */
async function fetchNasaEonetEvents(): Promise<{ alerts: DisasterAlert[]; ok: boolean }> {
  try {
    const url = `https://eonet.gsfc.nasa.gov/api/v3/events?days=60&bbox=82,12,98,29&limit=8`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`EONET HTTP ${res.status}`);
    const data = await res.json();
    const events: Array<{
      id: string;
      title: string;
      link?: string;
      categories?: Array<{ id?: string; title?: string }>;
      geometry?: Array<{ date?: string; coordinates?: number[] }>;
    }> = data?.events ?? [];

    const alerts: DisasterAlert[] = events.slice(0, 6).map((ev) => {
      const lastGeo = ev.geometry?.[ev.geometry.length - 1];
      const coords = Array.isArray(lastGeo?.coordinates) ? lastGeo!.coordinates! : [90.4, 23.7];
      const lng = typeof coords[0] === 'number' ? coords[0] : 90.4;
      const lat = typeof coords[1] === 'number' ? coords[1] : 23.7;
      const iso = lastGeo?.date ? lastGeo.date.slice(0, 10) : new Date().toISOString().slice(0, 10);
      const cat = ev.categories?.[0]?.title ?? 'Satellite Event';
      const isStormOrFlood = /storm|cyclone|flood/i.test(cat + ' ' + ev.title);

      return {
        id: `eonet-${ev.id}`,
        source: 'nasa-eonet',
        sourceLabel: 'NASA EONET v3 Satellite API',
        locationId: ev.id,
        locationName: `${cat} (${lat.toFixed(1)}°N, ${lng.toFixed(1)}°E)`,
        lat,
        lng,
        hazard: isStormOrFlood ? 'Cyclone / Storm' : 'NASA Satellite Event',
        severity: isStormOrFlood ? 'Warning' : 'Advisory',
        date: iso,
        dateLabel: dateLabel(iso),
        headline: ev.title,
        headlineBn: `নাসা স্যাটেলাইট পর্যবেক্ষণ: ${ev.title}`,
        detail: `Tracked by NASA Earth Observatory (${cat}). Coordinates ${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E in the Bay of Bengal / South Asia corridor.`,
        detailBn: `নাসা আর্থ অবজারভেটরি (${cat}) কর্তৃক শনাক্তকৃত প্রাকৃতিক ঘটনা (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)।`,
        farmerActions: isStormOrFlood ? ACTIONS_EN['Cyclone / Storm'] : ACTIONS_EN['NASA Satellite Event'],
        farmerActionsBn: isStormOrFlood ? ACTIONS_BN['Cyclone / Storm'] : ACTIONS_BN['NASA Satellite Event'],
        externalUrl: ev.link,
      };
    });

    return { alerts, ok: true };
  } catch {
    return { alerts: [], ok: false };
  }
}

/** Unified Multi-Agency Disaster Intelligence Aggregator */
export async function fetchMultiSourceDisasters(
  riverReadings: Record<string, StationReading>,
  riverOk = true
): Promise<MultiSourceDisasterFeed> {
  const stamp = nowTimeStr();

  const [wx, marine, usgs, nasa] = await Promise.all([
    fetchWeatherAlerts(),
    fetchMarineAlerts(),
    fetchUsgsEarthquakes(),
    fetchNasaEonetEvents(),
  ]);

  const riverAlerts: DisasterAlert[] = [];
  RIVER_STATIONS.forEach((st) => {
    const r = riverReadings[st.id];
    if (!r || r.status === 'Normal') return;
    const sev: Severity = r.status === 'Danger' ? 'Severe' : r.status === 'Warning' ? 'Warning' : 'Watch';
    riverAlerts.push({
      id: `river-${st.id}`,
      source: 'glofas',
      sourceLabel: 'Open-Meteo GloFAS Flood API',
      locationId: st.id,
      locationName: `${st.name} (${st.riverName})`,
      lat: st.lat,
      lng: st.lng,
      hazard: 'River Flood',
      severity: sev,
      date: r.forecastPeakDate,
      dateLabel: dateLabel(r.forecastPeakDate),
      headline:
        r.status === 'Rising'
          ? `${st.riverName} flow rising +${r.trendPct}% over 14-day window`
          : `${st.riverName} projected at ${r.status} threshold`,
      headlineBn:
        r.status === 'Rising'
          ? `${st.riverName} নদীর প্রবাহ আগামী দিনে ${r.trendPct}% বৃদ্ধির পূর্বাভাস`
          : `${st.riverName} নদীতে ${r.status} পর্যায়ের প্রবাহ`,
      detail: `Current discharge ${r.current.toLocaleString()} m³/s · Forecast peak ${r.forecastPeak.toLocaleString()} m³/s.`,
      detailBn: `বর্তমান প্রবাহ ${r.current.toLocaleString()} ঘনমিটার/সে. · সম্ভাব্য সর্বোচ্চ ${r.forecastPeak.toLocaleString()} ঘনমিটার/সে.।`,
      farmerActions: ACTIONS_EN['River Flood'],
      farmerActionsBn: ACTIONS_BN['River Flood'],
    });
  });

  const sources: ApiSourceStatus[] = [
    {
      id: 'open-meteo',
      nameEn: 'Open-Meteo Extreme Weather',
      nameBn: 'ওপেন-মেটিও চরম আবহাওয়া',
      ok: wx.ok,
      count: wx.alerts.length,
      updatedAt: stamp,
    },
    {
      id: 'glofas',
      nameEn: 'GloFAS River Flood Model',
      nameBn: 'নদীর বন্যা মডেল (GloFAS)',
      ok: riverOk,
      count: riverAlerts.length,
      updatedAt: stamp,
    },
    {
      id: 'marine',
      nameEn: 'Bay of Bengal Marine & Swell',
      nameBn: 'বঙ্গোপসাগর সামুদ্রিক ঢেউ API',
      ok: marine.ok,
      count: marine.alerts.length,
      updatedAt: stamp,
    },
    {
      id: 'usgs',
      nameEn: 'USGS Seismic Network',
      nameBn: 'ইউএসজিএস ভূমিকম্প নেটওয়ার্ক',
      ok: usgs.ok,
      count: usgs.alerts.length,
      updatedAt: stamp,
    },
    {
      id: 'nasa-eonet',
      nameEn: 'NASA EONET Satellite Tracker',
      nameBn: 'নাসা স্যাটেলাইট ইভেন্ট (EONET)',
      ok: nasa.ok,
      count: nasa.alerts.length,
      updatedAt: stamp,
    },
  ];

  const all = [...wx.alerts, ...riverAlerts, ...marine.alerts, ...usgs.alerts, ...nasa.alerts].sort(
    (a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] || b.date.localeCompare(a.date)
  );

  return {
    alerts: all,
    marineStations: marine.stations,
    sources,
  };
}
