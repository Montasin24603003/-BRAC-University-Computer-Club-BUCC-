import { BangladeshRegion, CropInfo } from '../types/agri';

export const BANGLADESH_CENTER: [number, number] = [23.8103, 90.3563];

export const BANGLADESH_BOUNDS: [[number, number], [number, number]] = [
  [20.5, 87.8],
  [26.8, 92.9],
];

/**
 * Simplified geographic border polygon of Bangladesh (~40 vertices)
 * for subtle map framing across Street, Satellite, and Dark tiles.
 */
export const BANGLADESH_BORDER_COORDS: [number, number][] = [
  [20.85, 92.30], // Teknaf
  [21.15, 92.15],
  [21.43, 91.97], // Cox's Bazar
  [21.85, 91.85],
  [22.33, 91.77], // Chattogram coast
  [22.75, 91.50], // Feni / Sitakunda
  [23.02, 91.58],
  [23.45, 91.28], // Cumilla east
  [23.85, 91.32], // Brahmanbaria / Akhaura
  [24.25, 91.75],
  [24.48, 92.20], // Moulvibazar east
  [24.88, 92.48], // Sylhet / Zakiganj
  [25.18, 92.22], // Jaflong
  [25.17, 91.42], // Sunamganj north
  [25.18, 90.30], // Sherpur / Haluaghat
  [25.55, 89.88], // Kurigram / Roumari
  [26.10, 89.75], // Lalmonirhat
  [26.35, 89.20], // Nilphamari
  [26.62, 88.45], // Panchagarh / Tetulia
  [26.15, 88.15], // Thakurgaon
  [25.63, 88.45], // Dinajpur west
  [25.15, 88.85], // Naogaon
  [24.65, 88.05], // Chapainawabganj
  [24.35, 88.55], // Rajshahi
  [24.05, 88.62], // Kushtia west
  [23.62, 88.62], // Chuadanga
  [23.15, 88.90], // Jashore west
  [22.65, 88.95], // Satkhira west
  [21.72, 89.05], // Sundarbans SW
  [21.82, 89.90], // Barguna
  [21.92, 90.22], // Patuakhali / Kuakata
  [22.25, 90.75], // Bhola south
  [22.55, 91.15], // Noakhali / Hatia
  [22.80, 91.45],
  [22.35, 92.55], // Rangamati / Bandarban east border
  [21.65, 92.58],
  [21.20, 92.38],
  [20.85, 92.30],
];

export const POPULAR_CROPS: string[] = [
  'All Crops',
  'Boro Rice',
  'Aman Rice',
  'Potato',
  'Wheat',
  'Maize',
  'Tea',
  'Mango',
  'Jute',
  'Winter Vegetables',
];

export const CROP_DATABASE: Record<string, CropInfo> = {
  'Boro Rice': {
    name: 'Boro Rice',
    season: 'Rabi',
    idealTempMin: 18,
    idealTempMax: 30,
    idealHumidityMin: 55,
    idealHumidityMax: 85,
    waterNeed: 'High',
    category: 'Cereal',
  },
  'Aman Rice': {
    name: 'Aman Rice',
    season: 'Kharif-2',
    idealTempMin: 24,
    idealTempMax: 34,
    idealHumidityMin: 70,
    idealHumidityMax: 95,
    waterNeed: 'High',
    category: 'Cereal',
  },
  'Saline-Tolerant Rice': {
    name: 'Saline-Tolerant Rice',
    season: 'Kharif-2',
    idealTempMin: 23,
    idealTempMax: 33,
    idealHumidityMin: 65,
    idealHumidityMax: 92,
    waterNeed: 'High',
    category: 'Cereal',
  },
  Potato: {
    name: 'Potato',
    season: 'Rabi',
    idealTempMin: 14,
    idealTempMax: 24,
    idealHumidityMin: 50,
    idealHumidityMax: 80,
    waterNeed: 'Moderate',
    category: 'Vegetable',
  },
  Wheat: {
    name: 'Wheat',
    season: 'Rabi',
    idealTempMin: 14,
    idealTempMax: 25,
    idealHumidityMin: 45,
    idealHumidityMax: 75,
    waterNeed: 'Moderate',
    category: 'Cereal',
  },
  Maize: {
    name: 'Maize',
    season: 'Rabi',
    idealTempMin: 18,
    idealTempMax: 31,
    idealHumidityMin: 50,
    idealHumidityMax: 80,
    waterNeed: 'Moderate',
    category: 'Cereal',
  },
  Jute: {
    name: 'Jute',
    season: 'Kharif-1',
    idealTempMin: 24,
    idealTempMax: 36,
    idealHumidityMin: 70,
    idealHumidityMax: 95,
    waterNeed: 'High',
    category: 'Cash Crop',
  },
  Tea: {
    name: 'Tea',
    season: 'Year-round',
    idealTempMin: 18,
    idealTempMax: 30,
    idealHumidityMin: 70,
    idealHumidityMax: 92,
    waterNeed: 'High',
    category: 'Plantation',
  },
  Mango: {
    name: 'Mango',
    season: 'Kharif-1',
    idealTempMin: 22,
    idealTempMax: 35,
    idealHumidityMin: 45,
    idealHumidityMax: 78,
    waterNeed: 'Low',
    category: 'Horticulture',
  },
  'Winter Vegetables': {
    name: 'Winter Vegetables',
    season: 'Rabi',
    idealTempMin: 15,
    idealTempMax: 27,
    idealHumidityMin: 50,
    idealHumidityMax: 80,
    waterNeed: 'Moderate',
    category: 'Vegetable',
  },
  Mustard: {
    name: 'Mustard',
    season: 'Rabi',
    idealTempMin: 14,
    idealTempMax: 25,
    idealHumidityMin: 45,
    idealHumidityMax: 75,
    waterNeed: 'Low',
    category: 'Cash Crop',
  },
  Sugarcane: {
    name: 'Sugarcane',
    season: 'Year-round',
    idealTempMin: 22,
    idealTempMax: 35,
    idealHumidityMin: 60,
    idealHumidityMax: 85,
    waterNeed: 'High',
    category: 'Cash Crop',
  },
  Litchi: {
    name: 'Litchi',
    season: 'Kharif-1',
    idealTempMin: 20,
    idealTempMax: 32,
    idealHumidityMin: 55,
    idealHumidityMax: 80,
    waterNeed: 'Moderate',
    category: 'Horticulture',
  },
  'Flowers & Horticulture': {
    name: 'Flowers & Horticulture',
    season: 'Rabi',
    idealTempMin: 16,
    idealTempMax: 28,
    idealHumidityMin: 50,
    idealHumidityMax: 80,
    waterNeed: 'Moderate',
    category: 'Horticulture',
  },
};

export const BANGLADESH_REGIONS: BangladeshRegion[] = [
  {
    id: 'dhaka',
    name: 'Dhaka & Manikganj',
    bnName: 'ঢাকা ও মানিকগঞ্জ',
    division: 'Dhaka',
    lat: 23.8103,
    lng: 90.4125,
    aez: 'AEZ-8: Young Brahmaputra & Jamuna Floodplain',
    soilType: 'Silt Loam & Alluvial Clay',
    soilPh: '6.2 – 7.1',
    climateRisk: 'River Erosion',
    irrigationType: 'Shallow Tube Wells & Surface Pumps',
    primaryCrops: ['Boro Rice', 'Winter Vegetables', 'Mustard', 'Jute'],
    farmingSummary:
      'Peri-urban intensive vegetable belt supplying Dhaka metro alongside fertile alluvial paddy plains.',
    cultivationHighlight: 'High-value greenhouse & peri-urban vegetable precision farming hub.',
    radiusMeters: 22000,
  },
  {
    id: 'mymensingh',
    name: 'Mymensingh',
    bnName: 'ময়মনসিংহ',
    division: 'Mymensingh',
    lat: 24.7471,
    lng: 90.4203,
    aez: 'AEZ-9: Old Brahmaputra Floodplain',
    soilType: 'Non-calcareous Dark Grey Floodplain',
    soilPh: '5.5 – 6.6',
    climateRisk: 'Moderate',
    irrigationType: 'Tube Wells & Canal Networks',
    primaryCrops: ['Boro Rice', 'Aman Rice', 'Mustard', 'Winter Vegetables'],
    farmingSummary:
      'Heartland of Bangladesh agricultural research (BAU) with triple-crop paddy systems and integrated aquaculture.',
    cultivationHighlight: 'Leading rice-fish integrated cultivation & seed innovation zone.',
    radiusMeters: 24000,
  },
  {
    id: 'rajshahi',
    name: 'Rajshahi (Barind Tract)',
    bnName: 'রাজশাহী (বরেন্দ্র)',
    division: 'Rajshahi',
    lat: 24.3745,
    lng: 88.6042,
    aez: 'AEZ-26: High Barind Tract',
    soilType: 'Deep Grey Terrace Clay Loam',
    soilPh: '5.2 – 6.4',
    climateRisk: 'Drought',
    irrigationType: 'Deep Tube Wells (BMDA) & Drip Irrigation',
    primaryCrops: ['Mango', 'Wheat', 'Potato', 'Maize'],
    farmingSummary:
      'Semi-arid elevated terrace famed for premium mangoes and drought-tolerant winter cereals.',
    cultivationHighlight: 'Ideal for AI soil-moisture sensors & smart drip irrigation to conserve groundwater.',
    radiusMeters: 24000,
  },
  {
    id: 'bogura',
    name: 'Bogura',
    bnName: 'বগুড়া',
    division: 'Rajshahi',
    lat: 24.8466,
    lng: 89.3773,
    aez: 'AEZ-4: Karatoya-Bangali Floodplain',
    soilType: 'Fertile Loamy & Silty Alluvium',
    soilPh: '5.8 – 6.8',
    climateRisk: 'Moderate',
    irrigationType: 'Shallow Tube Wells',
    primaryCrops: ['Potato', 'Boro Rice', 'Winter Vegetables', 'Maize'],
    farmingSummary:
      'Northern granary with year-round high-yield vegetable, chilli, and potato production.',
    cultivationHighlight: 'One of the highest cropping intensity districts in Bangladesh (250%+).',
    radiusMeters: 22000,
  },
  {
    id: 'rangpur',
    name: 'Rangpur',
    bnName: 'রংপুর',
    division: 'Rangpur',
    lat: 25.7439,
    lng: 89.2752,
    aez: 'AEZ-3: Tista Meander Floodplain',
    soilType: 'Sandy Loam to Silt Loam',
    soilPh: '5.4 – 6.5',
    climateRisk: 'Drought',
    irrigationType: 'Tista Barrage & Tube Wells',
    primaryCrops: ['Potato', 'Maize', 'Boro Rice', 'Winter Vegetables'],
    farmingSummary:
      'Cooler winter microclimate supports massive potato, hybrid maize, and high-yield Boro harvests.',
    cultivationHighlight: 'Top potato & winter maize production corridor in northern Bangladesh.',
    radiusMeters: 24000,
  },
  {
    id: 'dinajpur',
    name: 'Dinajpur',
    bnName: 'দিনাজপুর',
    division: 'Rangpur',
    lat: 25.6279,
    lng: 88.6332,
    aez: 'AEZ-1: Old Himalayan Piedmont Plain',
    soilType: 'Well-drained Sandy & Silt Loam',
    soilPh: '5.0 – 6.2',
    climateRisk: 'Drought',
    irrigationType: 'Deep & Shallow Tube Wells',
    primaryCrops: ['Aman Rice', 'Litchi', 'Wheat', 'Maize'],
    farmingSummary:
      'Renowned for aromatic Kataribhog rice, sweet litchi orchards, and northern wheat fields.',
    cultivationHighlight: 'Aromatic fine-grain rice & orchard pest-prediction showcase zone.',
    radiusMeters: 23000,
  },
  {
    id: 'sylhet',
    name: 'Sylhet & Moulvibazar',
    bnName: 'সিলেট ও মৌলভীবাজার',
    division: 'Sylhet',
    lat: 24.8949,
    lng: 91.8687,
    aez: 'AEZ-29: Northern & Eastern Hills',
    soilType: 'Acidic Brown Hill Loam',
    soilPh: '4.5 – 5.5',
    climateRisk: 'Flash Flood',
    irrigationType: 'Rain-fed & Hill Stream Gravity',
    primaryCrops: ['Tea', 'Aman Rice', 'Winter Vegetables'],
    farmingSummary:
      'High-rainfall rolling hills producing over 85% of Bangladesh tea alongside citrus and pineapple.',
    cultivationHighlight: 'Micro-climate humidity & rainfall monitoring for tea flush optimization.',
    radiusMeters: 24000,
  },
  {
    id: 'sunamganj',
    name: 'Sunamganj (Haor Basin)',
    bnName: 'সুনামগঞ্জ (হাওর)',
    division: 'Sylhet',
    lat: 25.0658,
    lng: 91.395,
    aez: 'AEZ-21: Sylhet Basin (Haor)',
    soilType: 'Heavy Clay Basin Soil',
    soilPh: '5.0 – 6.0',
    climateRisk: 'Flash Flood',
    irrigationType: 'Low-Lift Pumps from Haor Water',
    primaryCrops: ['Boro Rice', 'Mustard'],
    farmingSummary:
      'Low-lying wetland basin producing crucial single-crop Boro rice before April pre-monsoon flash floods.',
    cultivationHighlight: 'Early-warning rainfall & harvest-window prediction saves entire Boro crops.',
    radiusMeters: 25000,
  },
  {
    id: 'cumilla',
    name: 'Cumilla',
    bnName: 'কুমিল্লা',
    division: 'Chattogram',
    lat: 23.4607,
    lng: 91.1809,
    aez: 'AEZ-19: Old Meghna Estuarine Floodplain',
    soilType: 'Deep Silty Loam',
    soilPh: '5.6 – 6.8',
    climateRisk: 'Moderate',
    irrigationType: 'Shallow Tube Wells & Gumti Canal',
    primaryCrops: ['Boro Rice', 'Potato', 'Winter Vegetables', 'Aman Rice'],
    farmingSummary:
      'Historic cooperative farming pioneer with highly productive winter vegetables and double rice crops.',
    cultivationHighlight: 'Precision fertilizer scheduling & cooperative smart-farming model.',
    radiusMeters: 22000,
  },
  {
    id: 'chattogram',
    name: 'Chattogram & Hill Tracts',
    bnName: 'চট্টগ্রাম',
    division: 'Chattogram',
    lat: 22.3569,
    lng: 91.7832,
    aez: 'AEZ-23: Chittagong Coastal Plain',
    soilType: 'Piedmont Alluvium & Hill Clay',
    soilPh: '5.1 – 6.3',
    climateRisk: 'Cyclone',
    irrigationType: 'Rain-fed & Surface Reservoirs',
    primaryCrops: ['Aman Rice', 'Tea', 'Winter Vegetables'],
    farmingSummary:
      'Coastal plains and upland valleys supporting winter vegetables, tropical fruits, and tea gardens.',
    cultivationHighlight: 'Cyclone wind-alert & coastal soil drainage management.',
    radiusMeters: 23000,
  },
  {
    id: 'khulna',
    name: 'Khulna & Satkhira',
    bnName: 'খুলনা ও সাতক্ষীরা',
    division: 'Khulna',
    lat: 22.8456,
    lng: 89.5403,
    aez: 'AEZ-13: Ganges Tidal Floodplain',
    soilType: 'Saline Tidal Clay',
    soilPh: '6.8 – 7.9',
    climateRisk: 'Salinity',
    irrigationType: 'Freshwater Pond Storage & Tidal Gates',
    primaryCrops: ['Saline-Tolerant Rice', 'Winter Vegetables', 'Mango'],
    farmingSummary:
      'Coastal delta adapting through salt-tolerant BRRI rice varieties, gher aquaculture, and dyke vegetables.',
    cultivationHighlight: 'Soil salinity tracking & climate-resilient paddy cultivation.',
    radiusMeters: 25000,
  },
  {
    id: 'jashore',
    name: 'Jashore (Gadkhali)',
    bnName: 'যশোর (গদখালী)',
    division: 'Khulna',
    lat: 23.1664,
    lng: 89.2081,
    aez: 'AEZ-11: High Ganges River Floodplain',
    soilType: 'Calcareous Dark Grey Silt Loam',
    soilPh: '6.8 – 7.8',
    climateRisk: 'Drought',
    irrigationType: 'Shallow Tube Wells & Drip Systems',
    primaryCrops: ['Flowers & Horticulture', 'Winter Vegetables', 'Jute', 'Boro Rice'],
    farmingSummary:
      'Bangladesh’s flower capital (Gadkhali) and premier year-round commercial vegetable hub.',
    cultivationHighlight: 'High-margin floriculture & precision microclimate pest control.',
    radiusMeters: 22000,
  },
  {
    id: 'barishal',
    name: 'Barishal',
    bnName: 'বরিশাল',
    division: 'Barishal',
    lat: 22.701,
    lng: 90.3535,
    aez: 'AEZ-13: Lower Meghna Tidal Floodplain',
    soilType: 'Silty Clay Alluvium',
    soilPh: '6.0 – 7.2',
    climateRisk: 'Cyclone',
    irrigationType: 'Tidal Canal Gravity & Low-Lift Pumps',
    primaryCrops: ['Aman Rice', 'Boro Rice', 'Winter Vegetables'],
    farmingSummary:
      'Known as the "Granary of Bengal" with floating vegetable gardens (Dhap), guava orchards, and Aman rice.',
    cultivationHighlight: 'Floating-bed agriculture & tidal water-level smart scheduling.',
    radiusMeters: 23000,
  },
  {
    id: 'kushtia',
    name: 'Kushtia & Pabna',
    bnName: 'কুষ্টিয়া ও পাবনা',
    division: 'Khulna',
    lat: 23.9013,
    lng: 89.1205,
    aez: 'AEZ-11: Ganges River Floodplain',
    soilType: 'Calcareous Loam',
    soilPh: '7.0 – 7.8',
    climateRisk: 'River Erosion',
    irrigationType: 'Ganges-Kobadak (G-K) Irrigation Project',
    primaryCrops: ['Sugarcane', 'Jute', 'Wheat', 'Mustard'],
    farmingSummary:
      'Fertile Ganges-Kobadak irrigated belt specializing in golden jute, sugarcane, pulses, and onions.',
    cultivationHighlight: 'Canal irrigation efficiency & jute retting weather forecasting.',
    radiusMeters: 22000,
  },
];
