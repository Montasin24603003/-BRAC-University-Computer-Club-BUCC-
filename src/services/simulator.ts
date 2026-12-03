import {
  DEFAULT_PRICES,
  FERTILITY_FACTORS,
  FertilityLevel,
  IrrigationLevel,
  KG_PER_MAUND,
  LAND_UNIT_TO_HA,
  LandUnit,
  MANURE_CREDIT,
  PhosphorusSource,
  ProductKey,
  SimCrop,
  SowingTiming,
  TIMING_FACTORS,
  VARIETY_FACTORS,
  VarietyType,
} from '../data/fertilizer';

export interface SimInputs {
  crop: SimCrop;
  area: number;
  unit: LandUnit;
  fertility: FertilityLevel;
  irrigation: IrrigationLevel;
  variety: VarietyType;
  timing: SowingTiming;
  pSource: PhosphorusSource;
  cowdungTPerHa: number;
  vermicompostTPerHa: number;
  dosePct: number; // % of recommended dose actually applied
  ipm: boolean;
  weatherFactor: number; // 0.85 – 1.05
  riskFactor: number; // 0.8 – 1
  cropPrice: number;
  prices: Record<ProductKey, number>;
}

export interface ProductLine {
  key: ProductKey;
  kgPerHa: number;
  kgTotal: number;
  bags: number;
  cost: number;
}

export interface SimResult {
  hectares: number;
  nutrientsPerHa: { n: number; p: number; k: number; s: number; zn: number; b: number };
  products: ProductLine[];
  fertilizerCost: number;
  otherCost: number;
  totalCost: number;
  yieldTPerHa: number;
  totalYieldKg: number;
  totalYieldMaund: number;
  revenue: number;
  profit: number;
  bcr: number;
  responseCurve: { dose: number; yield: number }[];
  factors: { label: string; value: number }[];
}

/** Nutrient response (Mitscherlich-type) with a mild over-dose penalty. */
export function nutrientResponse(dosePct: number, fertility: FertilityLevel): number {
  const f = dosePct / 100;
  const soilSupply = { Low: 0.15, Medium: 0.3, Optimum: 0.45, High: 0.6 }[fertility];
  const supply = soilSupply + f;
  let r = 1 - Math.exp(-2.4 * supply);
  if (f > 1.2) r -= 0.12 * (f - 1.2) ** 2 + 0.02 * (f - 1.2);
  const ref = 1 - Math.exp(-2.4 * (soilSupply + 1));
  return Math.max(0.2, r / ref);
}

function round(n: number, d = 1) {
  const m = 10 ** d;
  return Math.round(n * m) / m;
}

export function runSimulation(i: SimInputs): SimResult {
  const hectares = Math.max(0, i.area) * LAND_UNIT_TO_HA[i.unit];
  const ff = FERTILITY_FACTORS[i.fertility];
  const doseF = i.dosePct / 100;

  // Manure credits
  const credit = {
    n: i.cowdungTPerHa * MANURE_CREDIT.cowdung.n + i.vermicompostTPerHa * MANURE_CREDIT.vermicompost.n,
    p: i.cowdungTPerHa * MANURE_CREDIT.cowdung.p + i.vermicompostTPerHa * MANURE_CREDIT.vermicompost.p,
    k: i.cowdungTPerHa * MANURE_CREDIT.cowdung.k + i.vermicompostTPerHa * MANURE_CREDIT.vermicompost.k,
  };

  const varietyNutrientScale = i.variety === 'Hybrid' ? 1.1 : i.variety === 'Local' ? 0.7 : 1;

  const nutrients = {
    n: Math.max(0, i.crop.n * ff.n * varietyNutrientScale - credit.n) * doseF,
    p: Math.max(0, i.crop.p * ff.other * varietyNutrientScale - credit.p) * doseF,
    k: Math.max(0, i.crop.k * ff.other * varietyNutrientScale - credit.k) * doseF,
    s: i.crop.s * ff.other * doseF,
    zn: i.crop.zn * ff.other * doseF,
    b: i.crop.b * ff.other * doseF,
  };

  // Product conversion
  const perHa: Partial<Record<ProductKey, number>> = {};
  let nFromP = 0;
  if (i.pSource === 'DAP') {
    perHa.DAP = nutrients.p / 0.2;
    nFromP = perHa.DAP * 0.18;
  } else {
    perHa.TSP = nutrients.p / 0.2;
  }
  perHa.Urea = Math.max(0, nutrients.n - nFromP) / 0.46;
  perHa.MoP = nutrients.k / 0.5;
  perHa.Gypsum = nutrients.s / 0.18;
  if (nutrients.zn > 0) perHa.Zinc = nutrients.zn / 0.36;
  if (nutrients.b > 0) perHa.Boron = nutrients.b / 0.17;

  const order: ProductKey[] = ['Urea', 'TSP', 'DAP', 'MoP', 'Gypsum', 'Zinc', 'Boron'];
  const products: ProductLine[] = order
    .filter((k) => perHa[k] !== undefined && (perHa[k] as number) > 0)
    .map((key) => {
      const kgPerHa = perHa[key] as number;
      const kgTotal = kgPerHa * hectares;
      const price = i.prices[key] ?? DEFAULT_PRICES[key];
      return {
        key,
        kgPerHa: round(kgPerHa),
        kgTotal: round(kgTotal, 2),
        bags: round(kgTotal / 50, 2),
        cost: Math.round(kgTotal * price),
      };
    });

  const fertilizerCost = products.reduce((s, p) => s + p.cost, 0);
  const otherCost = Math.round(i.crop.otherCostPerHa * hectares);

  // Yield model
  const irrigationF =
    i.irrigation === 'Full' ? 1 : i.irrigation === 'Partial' ? 0.85 + (i.crop.rainfedFactor - 0.5) * 0.2 : i.crop.rainfedFactor;
  const nutrientF = nutrientResponse(i.dosePct, i.fertility);
  const manureBonus = 1 + Math.min(0.06, i.cowdungTPerHa * 0.006 + i.vermicompostTPerHa * 0.015);
  const ipmF = i.ipm ? 1 : 0.88;

  const factors = [
    { label: 'Variety', value: VARIETY_FACTORS[i.variety] },
    { label: 'Irrigation', value: irrigationF },
    { label: 'Fertilizer dose', value: nutrientF },
    { label: 'Sowing time', value: TIMING_FACTORS[i.timing] },
    { label: 'Organic matter', value: manureBonus },
    { label: 'Pest management', value: ipmF },
    { label: 'Current weather', value: i.weatherFactor },
    { label: 'Regional climate risk', value: i.riskFactor },
  ];

  const combined = factors.reduce((p, f) => p * f.value, 1);
  const yieldTPerHa = i.crop.baseYield * combined;
  const totalYieldKg = yieldTPerHa * 1000 * hectares;
  const revenue = Math.round(totalYieldKg * i.cropPrice);
  const totalCost = fertilizerCost + otherCost;
  const profit = revenue - totalCost;

  const nonDose = combined / nutrientF;
  const responseCurve = Array.from({ length: 16 }, (_, idx) => {
    const dose = idx * 10;
    return { dose, yield: round(i.crop.baseYield * nonDose * nutrientResponse(dose, i.fertility), 2) };
  });

  return {
    hectares: round(hectares, 3),
    nutrientsPerHa: {
      n: round(nutrients.n), p: round(nutrients.p), k: round(nutrients.k),
      s: round(nutrients.s), zn: round(nutrients.zn, 2), b: round(nutrients.b, 2),
    },
    products,
    fertilizerCost,
    otherCost,
    totalCost,
    yieldTPerHa: round(yieldTPerHa, 2),
    totalYieldKg: Math.round(totalYieldKg),
    totalYieldMaund: round(totalYieldKg / KG_PER_MAUND, 1),
    revenue,
    profit,
    bcr: totalCost > 0 ? round(revenue / totalCost, 2) : 0,
    responseCurve,
    factors: factors.map((f) => ({ label: f.label, value: round(f.value, 2) })),
  };
}
