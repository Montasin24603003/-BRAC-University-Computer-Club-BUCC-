export type FertilityLevel = 'Low' | 'Medium' | 'Optimum' | 'High';
export type IrrigationLevel = 'Full' | 'Partial' | 'Rain-fed';
export type VarietyType = 'Local' | 'HYV' | 'Hybrid';
export type SowingTiming = 'Early' | 'Optimal' | 'Late';
export type LandUnit = 'decimal' | 'bigha' | 'acre' | 'hectare';
export type PhosphorusSource = 'TSP' | 'DAP';

export interface SimCrop {
  id: string;
  name: string;
  season: string;
  /** Nutrient recommendation at medium soil fertility, kg/ha */
  n: number;
  p: number;
  k: number;
  s: number;
  zn: number;
  b: number;
  /** Attainable yield with HYV, full irrigation, t/ha */
  baseYield: number;
  pricePerKg: number;
  otherCostPerHa: number;
  rainfedFactor: number;
  durationDays: number;
  schedule: { stage: string; dayRange: string; task: string }[];
}

export const LAND_UNIT_TO_HA: Record<LandUnit, number> = {
  decimal: 1 / 247.105,
  bigha: 33 / 247.105,
  acre: 100 / 247.105,
  hectare: 1,
};

export const FERTILIZER_PRODUCTS = {
  Urea: { label: 'Urea', nutrient: '46% N' },
  TSP: { label: 'TSP', nutrient: '20% P' },
  DAP: { label: 'DAP', nutrient: '18% N + 20% P' },
  MoP: { label: 'MoP', nutrient: '50% K' },
  Gypsum: { label: 'Gypsum', nutrient: '18% S' },
  Zinc: { label: 'Zinc Sulphate', nutrient: '36% Zn' },
  Boron: { label: 'Boric Acid', nutrient: '17% B' },
} as const;

export type ProductKey = keyof typeof FERTILIZER_PRODUCTS;

export const DEFAULT_PRICES: Record<ProductKey, number> = {
  Urea: 27,
  TSP: 27,
  DAP: 21,
  MoP: 20,
  Gypsum: 15,
  Zinc: 200,
  Boron: 250,
};

export const SIM_CROPS: SimCrop[] = [
  {
    id: 'boro', name: 'Boro Rice', season: 'Rabi (Dec – May)',
    n: 140, p: 20, k: 60, s: 15, zn: 2.5, b: 0,
    baseYield: 6.0, pricePerKg: 30, otherCostPerHa: 95000, rainfedFactor: 0.5, durationDays: 150,
    schedule: [
      { stage: 'Final land preparation', dayRange: 'Day 0', task: 'All TSP/DAP, MoP (2/3), gypsum and zinc' },
      { stage: '1st urea top-dress', dayRange: '15–20 DAT', task: '1/3 of urea after weeding' },
      { stage: '2nd urea top-dress', dayRange: '30–35 DAT', task: '1/3 of urea at active tillering' },
      { stage: '3rd urea + MoP', dayRange: '5–7 days before PI', task: 'Last 1/3 urea and remaining MoP' },
    ],
  },
  {
    id: 'aman', name: 'Aman Rice', season: 'Kharif-2 (Jul – Nov)',
    n: 90, p: 12, k: 40, s: 10, zn: 1.5, b: 0,
    baseYield: 4.8, pricePerKg: 30, otherCostPerHa: 65000, rainfedFactor: 0.95, durationDays: 130,
    schedule: [
      { stage: 'Final land preparation', dayRange: 'Day 0', task: 'All TSP/DAP, MoP, gypsum and zinc' },
      { stage: '1st urea top-dress', dayRange: '10–15 DAT', task: '1/3 of urea' },
      { stage: '2nd urea top-dress', dayRange: '25–30 DAT', task: '1/3 of urea' },
      { stage: '3rd urea top-dress', dayRange: '40–45 DAT', task: 'Last 1/3 urea before panicle initiation' },
    ],
  },
  {
    id: 'wheat', name: 'Wheat', season: 'Rabi (Nov – Mar)',
    n: 100, p: 25, k: 60, s: 15, zn: 2, b: 1,
    baseYield: 3.5, pricePerKg: 38, otherCostPerHa: 55000, rainfedFactor: 0.75, durationDays: 105,
    schedule: [
      { stage: 'Sowing', dayRange: 'Day 0', task: '2/3 urea, all TSP/DAP, MoP, gypsum, zinc and boron' },
      { stage: 'Crown root initiation', dayRange: '17–21 DAS', task: 'Remaining 1/3 urea with first irrigation' },
    ],
  },
  {
    id: 'maize', name: 'Hybrid Maize', season: 'Rabi (Nov – Apr)',
    n: 220, p: 50, k: 100, s: 35, zn: 4, b: 1.5,
    baseYield: 9.5, pricePerKg: 28, otherCostPerHa: 85000, rainfedFactor: 0.7, durationDays: 145,
    schedule: [
      { stage: 'Sowing', dayRange: 'Day 0', task: '1/3 urea, all TSP/DAP, MoP, gypsum, zinc and boron' },
      { stage: '8–10 leaf stage', dayRange: '30–35 DAS', task: '1/3 urea with irrigation' },
      { stage: 'Pre-tasselling', dayRange: '60–70 DAS', task: 'Last 1/3 urea' },
    ],
  },
  {
    id: 'potato', name: 'Potato', season: 'Rabi (Nov – Feb)',
    n: 140, p: 30, k: 125, s: 15, zn: 2.5, b: 1,
    baseYield: 25, pricePerKg: 22, otherCostPerHa: 180000, rainfedFactor: 0.6, durationDays: 90,
    schedule: [
      { stage: 'Planting', dayRange: 'Day 0', task: '1/2 urea, all TSP/DAP, MoP, gypsum, zinc and boron' },
      { stage: 'Earthing up', dayRange: '30–35 DAP', task: 'Remaining 1/2 urea, then irrigate' },
    ],
  },
  {
    id: 'mustard', name: 'Mustard', season: 'Rabi (Nov – Feb)',
    n: 100, p: 30, k: 50, s: 25, zn: 2, b: 1.5,
    baseYield: 1.6, pricePerKg: 85, otherCostPerHa: 40000, rainfedFactor: 0.8, durationDays: 85,
    schedule: [
      { stage: 'Sowing', dayRange: 'Day 0', task: '1/2 urea and all other fertilizers' },
      { stage: 'Flower initiation', dayRange: '25–30 DAS', task: 'Remaining 1/2 urea' },
    ],
  },
  {
    id: 'jute', name: 'Jute (fibre)', season: 'Kharif-1 (Mar – Jul)',
    n: 80, p: 10, k: 40, s: 10, zn: 0, b: 0,
    baseYield: 2.6, pricePerKg: 70, otherCostPerHa: 70000, rainfedFactor: 0.95, durationDays: 120,
    schedule: [
      { stage: 'Sowing', dayRange: 'Day 0', task: '1/3 urea, all TSP/DAP, MoP and gypsum' },
      { stage: 'Top-dress 1', dayRange: '30–35 DAS', task: '1/3 urea after thinning' },
      { stage: 'Top-dress 2', dayRange: '45–50 DAS', task: 'Last 1/3 urea' },
    ],
  },
  {
    id: 'tomato', name: 'Tomato (winter veg.)', season: 'Rabi (Oct – Mar)',
    n: 150, p: 40, k: 90, s: 20, zn: 3, b: 1.5,
    baseYield: 45, pricePerKg: 25, otherCostPerHa: 200000, rainfedFactor: 0.6, durationDays: 120,
    schedule: [
      { stage: 'Transplanting', dayRange: 'Day 0', task: 'All TSP/DAP, gypsum, zinc, boron and 1/2 MoP' },
      { stage: 'Top-dress 1', dayRange: '15 DAT', task: '1/3 urea' },
      { stage: 'Top-dress 2', dayRange: '35 DAT', task: '1/3 urea and 1/2 MoP' },
      { stage: 'Top-dress 3', dayRange: '55 DAT', task: 'Last 1/3 urea at fruiting' },
    ],
  },
  {
    id: 'sugarcane', name: 'Sugarcane', season: 'Year-round (12 months)',
    n: 150, p: 40, k: 110, s: 25, zn: 3, b: 0,
    baseYield: 70, pricePerKg: 4.5, otherCostPerHa: 150000, rainfedFactor: 0.75, durationDays: 365,
    schedule: [
      { stage: 'Planting', dayRange: 'Day 0', task: '1/3 urea, all TSP/DAP, gypsum, zinc and 1/2 MoP' },
      { stage: 'Tillering', dayRange: '90–120 DAP', task: '1/3 urea and 1/2 MoP' },
      { stage: 'Grand growth', dayRange: '150–180 DAP', task: 'Last 1/3 urea' },
    ],
  },
];

export const FERTILITY_FACTORS: Record<FertilityLevel, { n: number; other: number }> = {
  Low: { n: 1.15, other: 1.25 },
  Medium: { n: 1, other: 1 },
  Optimum: { n: 0.85, other: 0.7 },
  High: { n: 0.7, other: 0.4 },
};

export const VARIETY_FACTORS: Record<VarietyType, number> = { Local: 0.65, HYV: 1, Hybrid: 1.15 };
export const TIMING_FACTORS: Record<SowingTiming, number> = { Early: 0.93, Optimal: 1, Late: 0.82 };

/** Approximate first-season nutrient release per tonne of manure (kg). */
export const MANURE_CREDIT = {
  cowdung: { n: 3, p: 1, k: 3 },
  vermicompost: { n: 8, p: 4, k: 6 },
};

export const KG_PER_MAUND = 37.32;
