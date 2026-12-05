export type BangladeshSeason = 'Rabi' | 'Kharif-1' | 'Kharif-2';

export type MapLayerMode = 'suitability' | 'weather' | 'cultivation';
export type TileStyle = 'dark' | 'street' | 'satellite';

export interface CropInfo {
  name: string;
  season: BangladeshSeason | 'Year-round';
  idealTempMin: number;
  idealTempMax: number;
  idealHumidityMin: number;
  idealHumidityMax: number;
  waterNeed: 'Low' | 'Moderate' | 'High';
  category: 'Cereal' | 'Cash Crop' | 'Horticulture' | 'Vegetable' | 'Plantation';
}

export interface BangladeshRegion {
  id: string;
  name: string;
  bnName: string;
  division: string;
  lat: number;
  lng: number;
  aez: string;
  soilType: string;
  soilPh: string;
  climateRisk: 'Flash Flood' | 'Salinity' | 'Drought' | 'River Erosion' | 'Cyclone' | 'Moderate';
  irrigationType: string;
  primaryCrops: string[];
  farmingSummary: string;
  cultivationHighlight: string;
  radiusMeters: number;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  rainSum: number;
  rainProb: number;
  evapotranspiration: number;
  uvMax: number;
  weatherCode: number;
}

export interface LiveWeatherTelemetry {
  lat: number;
  lng: number;
  elevation: number;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  surfacePressure: number;
  cloudCover: number;
  weatherCode: number;
  weatherLabel: string;
  soilTemp0cm: number;
  soilMoisture: number; // m³/m³ (0.0 to 0.5)
  evapotranspiration: number; // mm/day
  uvIndex: number;
  aqi: number | null;
  pm25: number | null;
  daily: DailyForecast[];
  fetchedAt: string;
  source?: string;
  isFallback?: boolean;
}

export interface RegionQuickWeather {
  regionId: string;
  temperature: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  soilMoisture: number;
  suitabilityScore: number;
}

export interface CropSuitabilityResult {
  cropName: string;
  score: number; // 0 - 100
  status: 'Optimal' | 'Good' | 'Caution' | 'Unsuitable';
  reason: string;
  seasonMatch: boolean;
}

export interface AgriAdvisory {
  overallScore: number;
  rating: 'Excellent' | 'Good' | 'Moderate' | 'Challenging';
  activeSeason: BangladeshSeason;
  irrigationAdvice: {
    level: 'No Irrigation Needed' | 'Light Irrigation' | 'Standard Irrigation' | 'Urgent Irrigation';
    detail: string;
  };
  pestRisk: {
    level: 'Low' | 'Moderate' | 'High';
    detail: string;
  };
  cropRecommendations: CropSuitabilityResult[];
  fieldInsights: string[];
}

export interface CustomMapPoint {
  lat: number;
  lng: number;
  placeName: string;
  districtHint?: string;
}
