import type { DivisionId } from '../services/climateApi';

export type CropId =
  | 'boro-rice'
  | 'aman-rice'
  | 'mustard'
  | 'potato'
  | 'wheat'
  | 'jute'
  | 'mango'
  | 'tea';

export interface BilingualText {
  bn: string;
  en: string;
}

export interface DivisionSoilProfile {
  divisionId: DivisionId;
  areaName: BilingualText;
  soilType: BilingualText;
  ph: number;
  nitrogenPct: number; // 0-100 index
  phosphorusPct: number; // 0-100 index
  potassiumPct: number; // 0-100 index
  organicMatterPct: number; // %
  moistureRetention: BilingualText;
  salinityDsM: string;
  recommendedCrops: CropId[];
  localTip: BilingualText;
}

export interface CropGuideline {
  id: CropId;
  name: BilingualText;
  emoji: string;
  season: BilingualText;
  plantingWindow: BilingualText;
  harvestWindow: BilingualText;
  idealPh: string;
  idealTemp: string;
  durationDays: string;
  sensitivity: 'Low' | 'Moderate' | 'High';
  sensitivityBn: string;
  steps: {
    title: BilingualText;
    detail: BilingualText;
  }[];
  weatherImpact: {
    summary: BilingualText;
    heatEffect: BilingualText;
    rainEffect: BilingualText;
    adaptation: BilingualText;
  };
}

export const DIVISION_SOIL_PROFILES: Record<DivisionId, DivisionSoilProfile> = {
  dhaka: {
    divisionId: 'dhaka',
    areaName: { bn: 'ঢাকা ও মধুপুর গড় অঞ্চল', en: 'Dhaka & Madhupur Tract' },
    soilType: { bn: 'দোআঁশ ও এঁটেল-দোআঁশ (পলি মাটি)', en: 'Alluvial Loam & Clay-Loam' },
    ph: 6.2,
    nitrogenPct: 62,
    phosphorusPct: 58,
    potassiumPct: 71,
    organicMatterPct: 1.8,
    moistureRetention: { bn: 'মাঝারি থেকে উচ্চ', en: 'Moderate to High' },
    salinityDsM: '0.4 dS/m (Normal)',
    recommendedCrops: ['boro-rice', 'mustard', 'potato', 'jute'],
    localTip: {
      bn: 'মধুপুর ও পদ্মা-মেঘনা অববাহিকার দোআঁশ মাটিতে জৈব সার প্রয়োগ করলে বোরো ও সরিষার ফলন ২০% পর্যন্ত বাড়ে।',
      en: 'Adding compost to Dhaka’s alluvial loam boosts Boro rice and mustard yields by up to 20%.',
    },
  },
  rajshahi: {
    divisionId: 'rajshahi',
    areaName: { bn: 'রাজশাহী ও বরেন্দ্র অঞ্চল', en: 'Rajshahi & Barind Tract' },
    soilType: { bn: 'লালচে এঁটেল-দোআঁশ (বরেন্দ্র মাটি)', en: 'Barind Terrace Clay-Loam' },
    ph: 5.7,
    nitrogenPct: 48,
    phosphorusPct: 52,
    potassiumPct: 68,
    organicMatterPct: 1.2,
    moistureRetention: { bn: 'কম (দ্রুত শুকিয়ে যায়)', en: 'Low (Dries Quickly)' },
    salinityDsM: '0.3 dS/m (Normal)',
    recommendedCrops: ['mango', 'wheat', 'aman-rice', 'mustard'],
    localTip: {
      bn: 'খরাপ্রবণ বরেন্দ্র মাটিতে মালচিং ও ড্রিপ সেচ ব্যবহার করলে গম ও আম চাষে পানির অপচয় রোধ হয়।',
      en: 'Mulching and drip irrigation in drought-prone Barind soil conserve moisture for wheat and mango.',
    },
  },
  khulna: {
    divisionId: 'khulna',
    areaName: { bn: 'খুলনা ও সুন্দরবন উপকূল', en: 'Khulna & Coastal Sundarbans' },
    soilType: { bn: 'লবণাক্ত পলি ও এঁটেল মাটি', en: 'Saline Tidal Clay & Silt' },
    ph: 7.4,
    nitrogenPct: 54,
    phosphorusPct: 61,
    potassiumPct: 82,
    organicMatterPct: 2.1,
    moistureRetention: { bn: 'উচ্চ', en: 'High' },
    salinityDsM: '4.8 dS/m (Moderate Saline)',
    recommendedCrops: ['aman-rice', 'boro-rice', 'mustard', 'jute'],
    localTip: {
      bn: 'উপকূলীয় লবণাক্ততা মোকাবিলায় ব্রি ধান-৬৭ বা ব্রি ধান-৯৭ এর মতো লবণসহিষ্ণু জাত বেছে নিন।',
      en: 'Choose salt-tolerant varieties like BRRI dhan-67 or BRRI dhan-97 to counter coastal salinity.',
    },
  },
  sylhet: {
    divisionId: 'sylhet',
    areaName: { bn: 'সিলেট ও হাওর-টিলা অঞ্চল', en: 'Sylhet & Haor-Hill Basin' },
    soilType: { bn: 'অম্লীয় বেলে-দোআঁশ ও হাওর কাদা', en: 'Acidic Sandy-Loam & Haor Clay' },
    ph: 5.1,
    nitrogenPct: 74,
    phosphorusPct: 44,
    potassiumPct: 59,
    organicMatterPct: 2.8,
    moistureRetention: { bn: 'অত্যন্ত উচ্চ', en: 'Very High' },
    salinityDsM: '0.2 dS/m (Normal)',
    recommendedCrops: ['tea', 'boro-rice', 'aman-rice', 'potato'],
    localTip: {
      bn: 'হাওর এলাকায় আগাম বন্যার আগে ঘরে তুলতে স্বল্পমেয়াদী ব্রি ধান-২৮ বা ব্রি ধান-৮৯ রোপণ করুন।',
      en: 'Plant short-duration Boro varieties in Haor basins to harvest before early April flash floods.',
    },
  },
  rangpur: {
    divisionId: 'rangpur',
    areaName: { bn: 'রংপুর ও তিস্তা প্লাবনভূমি', en: 'Rangpur & Teesta Floodplain' },
    soilType: { bn: 'উর্বর বেলে-দোআঁশ (তিস্তা পলি)', en: 'Fertile Teesta Sandy-Loam' },
    ph: 6.0,
    nitrogenPct: 66,
    phosphorusPct: 64,
    potassiumPct: 70,
    organicMatterPct: 1.9,
    moistureRetention: { bn: 'মাঝারি', en: 'Moderate' },
    salinityDsM: '0.3 dS/m (Normal)',
    recommendedCrops: ['potato', 'wheat', 'jute', 'boro-rice'],
    localTip: {
      bn: 'তিস্তার বেলে-দোআঁশ মাটি আলু ও পাট চাষের জন্য দেশের অন্যতম সেরা অঞ্চল।',
      en: 'Teesta sandy-loam is among Bangladesh’s finest soils for high-yield potato and jute cultivation.',
    },
  },
  barishal: {
    divisionId: 'barishal',
    areaName: { bn: 'বরিশাল ও গাঙ্গেয় জোয়ার-ভাটা অঞ্চল', en: 'Barishal Tidal Floodplain' },
    soilType: { bn: 'জোয়ার-ভাটার পলি ও এঁটেল মাটি', en: 'Ganges Tidal Silty Clay' },
    ph: 6.9,
    nitrogenPct: 69,
    phosphorusPct: 60,
    potassiumPct: 79,
    organicMatterPct: 2.3,
    moistureRetention: { bn: 'অত্যন্ত উচ্চ', en: 'Very High' },
    salinityDsM: '2.6 dS/m (Mild Saline)',
    recommendedCrops: ['aman-rice', 'boro-rice', 'mustard', 'jute'],
    localTip: {
      bn: 'জোয়ার-ভাটার পানি নেমে যাওয়ার পরপরই আমন ও রবি মৌসুমে সরিষা বপন করলে বাড়তি সেচের প্রয়োজন কমে।',
      en: 'Sowing Aman and Rabi mustard right after tidal recession reduces supplemental irrigation needs.',
    },
  },
  chattogram: {
    divisionId: 'chattogram',
    areaName: { bn: 'চট্টগ্রাম ও পার্বত্য উপকূল', en: 'Chattogram & Hill Coastal Belt' },
    soilType: { bn: 'পাহাড়ি বেলে-দোআঁশ ও উপকূলীয় পলি', en: 'Piedmont Loam & Coastal Silt' },
    ph: 5.6,
    nitrogenPct: 60,
    phosphorusPct: 50,
    potassiumPct: 65,
    organicMatterPct: 2.0,
    moistureRetention: { bn: 'মাঝারি', en: 'Moderate' },
    salinityDsM: '1.9 dS/m (Coastal Mild)',
    recommendedCrops: ['aman-rice', 'tea', 'potato', 'mango'],
    localTip: {
      bn: 'পাহাড়ি ঢালে জৈব সার ও জিপসাম প্রয়োগ করলে মাটির অম্লতা নিয়ন্ত্রণে থাকে এবং ফলন বাড়ে।',
      en: 'Applying organic compost and gypsum on piedmont slopes balances acidity and boosts yield.',
    },
  },
  mymensingh: {
    divisionId: 'mymensingh',
    areaName: { bn: 'ময়মনসিংহ ও পুরাতন ব্রহ্মপুত্র পলি', en: 'Mymensingh & Old Brahmaputra' },
    soilType: { bn: 'গাঢ় ধূসর পলি ও দোআঁশ মাটি', en: 'Dark Grey Brahmaputra Loam' },
    ph: 6.3,
    nitrogenPct: 72,
    phosphorusPct: 63,
    potassiumPct: 74,
    organicMatterPct: 2.2,
    moistureRetention: { bn: 'উচ্চ', en: 'High' },
    salinityDsM: '0.2 dS/m (Normal)',
    recommendedCrops: ['boro-rice', 'aman-rice', 'jute', 'mustard'],
    localTip: {
      bn: 'ব্রহ্মপুত্র অববাহিকার উর্বর দোআঁশ মাটিতে বোরো-আমন-সরিষা শস্যপর্যায় সবচেয়ে লাভজনক।',
      en: 'A Boro–Aman–Mustard three-crop rotation thrives in Mymensingh’s fertile Brahmaputra loam.',
    },
  },
};

export const CROP_GUIDELINES: Record<CropId, CropGuideline> = {
  'boro-rice': {
    id: 'boro-rice',
    name: { bn: 'বোরো ধান', en: 'Boro Rice' },
    emoji: '🌾',
    season: { bn: 'রবি মৌসুম (শীতকাল)', en: 'Robi Season (Winter)' },
    plantingWindow: { bn: 'নভেম্বর – জানুয়ারি (রোপণ)', en: 'Nov – Jan (Transplanting)' },
    harvestWindow: { bn: 'এপ্রিল – মে', en: 'April – May' },
    idealPh: '5.5 – 6.8',
    idealTemp: '20°C – 32°C',
    durationDays: '140–150 Days',
    sensitivity: 'High',
    sensitivityBn: 'উচ্চ সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. জমি তৈরি ও বীজতলা', en: '1. Land Prep & Seedbed' },
        detail: {
          bn: '৩–৪ বার চাষ ও মই দিয়ে জমি সমতল করুন। প্রতি শতকে ৩ কেজি জৈব সার মিশিয়ে ৩৫–৪০ দিন বয়সী চারা রোপণ করুন।',
          en: 'Plow 3–4 times and level the field. Mix organic compost and transplant 35–40 day old seedlings at 20×15 cm spacing.',
        },
      },
      {
        title: { bn: '২. সার ব্যবস্থাপনা (বিঘা প্রতি)', en: '2. Fertilizer Schedule (per Bigha)' },
        detail: {
          bn: 'জমি তৈরির সময় টিএসপি ১৫ কেজি, এমওপি ১২ কেজি ও জিপসাম ১০ কেজি দিন। ইউরিয়া ৩ কিস্তিতে (১৫, ৩০ ও ৫০ দিনে) মোট ২৮ কেজি প্রয়োগ করুন।',
          en: 'Apply TSP 15kg, MoP 12kg, Gypsum 10kg at basal prep. Top-dress Urea 28kg in 3 splits at 15, 30, and 50 DAT.',
        },
      },
      {
        title: { bn: '৩. সেচ ও পোকামাকড় দমন', en: '3. AWD Irrigation & Pest Care' },
        detail: {
          bn: 'পর্যায়ক্রমিক ভেজানো ও শুকানো (AWD) পদ্ধতিতে সেচ দিলে ২৫% পানি সাশ্রয় হয়। মাজরা পোকা দমনে আলোর ফাঁদ ব্যবহার করুন।',
          en: 'Use Alternate Wetting & Drying (AWD) irrigation to save 25% water. Install light traps for stem borer control.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'এপ্রিলের আগাম তাপদাহ (>৩৫°C) ধানের ফুল ফোটার সময় চিটা সৃষ্টি করতে পারে।',
        en: 'Early April heatwaves (>35°C) during flowering can cause spikelet sterility and empty grains.',
      },
      heatEffect: {
        bn: 'অতিরিক্ত গরমে পরাগায়ন ব্যাহত হয় এবং ফলন ১৫–২২% কমতে পারে।',
        en: 'Heat stress during anthesis reduces pollination and can cut yield by 15–22%.',
      },
      rainEffect: {
        bn: 'হাওর অঞ্চলে আগাম ভারী বৃষ্টি ও পাহাড়ি ঢল ফসল ডুবিয়ে দেওয়ার ঝুঁকি বাড়ায়।',
        en: 'Early heavy pre-monsoon rain in Haor basins poses flash-flood submergence risk.',
      },
      adaptation: {
        bn: 'নভেম্বরের মাঝামাঝি আগাম চারা রোপণ করুন এবং ব্রি ধান-৮৯ বা তাপ-সহিষ্ণু জাত বেছে নিন।',
        en: 'Transplant early in mid-November and adopt heat-tolerant BRRI dhan-89 or short-duration varieties.',
      },
    },
  },
  'aman-rice': {
    id: 'aman-rice',
    name: { bn: 'আমন ধান', en: 'Aman Rice' },
    emoji: '🌱',
    season: { bn: 'খরিফ-২ (বর্ষা মৌসুম)', en: 'Kharif-2 (Monsoon)' },
    plantingWindow: { bn: 'জুলাই – আগস্ট', en: 'July – August' },
    harvestWindow: { bn: 'নভেম্বর – ডিসেম্বর', en: 'November – December' },
    idealPh: '5.5 – 7.2',
    idealTemp: '24°C – 33°C',
    durationDays: '125–140 Days',
    sensitivity: 'Moderate',
    sensitivityBn: 'মাঝারি সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. চারার বয়স ও রোপণ', en: '1. Seedling Age & Spacing' },
        detail: {
          bn: '২৫–৩০ দিন বয়সী সুস্থ চারা ২০×২০ সেমি দূরত্বে রোপণ করুন। ব্রি ধান-৭১ বা ব্রি ধান-৮৭ অত্যন্ত উপযোগী।',
          en: 'Transplant 25–30 day healthy seedlings at 20×20 cm. BRRI dhan-71 and BRRI dhan-87 perform strongly.',
        },
      },
      {
        title: { bn: '২. সুষম সার প্রয়োগ', en: '2. Balanced Nutrition' },
        detail: {
          bn: 'রোপণের আগে টিএসপি ও এমওপি দিন। ইউরিয়া ২১ কেজি সমান দুই কিস্তিতে (২০ ও ৪০ দিনে) প্রয়োগ করুন।',
          en: 'Apply basal TSP & MoP, followed by 21kg Urea per bigha split at 20 and 40 days after transplanting.',
        },
      },
      {
        title: { bn: '৩. পানি নিষ্কাশন ও সংগ্রহ', en: '3. Drainage & Harvest' },
        detail: {
          bn: 'অতিরিক্ত জলাবদ্ধতা এড়াতে আইল ঠিক রাখুন। ৮০% ধান পেকে সোনালি হলে ফসল কাটুন।',
          en: 'Maintain bund drainage during heavy downpours. Harvest when 80% of panicles turn golden yellow.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'বর্ষা দেরিতে শুরু হলে বা আগস্ট-সেপ্টেম্বরে দীর্ঘ খরা হলে চারা শুকিয়ে যেতে পারে।',
        en: 'Delayed monsoon onset or mid-season dry spells in Aug–Sep can stress tillering.',
      },
      heatEffect: {
        bn: 'রাতের তাপমাত্রা বেড়ে যাওয়ায় দানা পুষ্ট হওয়া কিছুটা ব্যাহত হতে পারে।',
        en: 'Higher nighttime temperatures can slightly reduce grain filling weight.',
      },
      rainEffect: {
        bn: 'ঘূর্ণিঝড় ও জলোচ্ছ্বাস উপকূলীয় আমন ক্ষেত প্লাবিত করতে পারে।',
        en: 'Late-monsoon cyclones and tidal surges threaten coastal Aman fields.',
      },
      adaptation: {
        bn: 'খরা-সহিষ্ণু ব্রি ধান-৭১ এবং জলাবদ্ধতা-সহিষ্ণু ব্রি ধান-৫২ ব্যবহার করুন।',
        en: 'Use drought-tolerant BRRI dhan-71 in the west and submergence-tolerant BRRI dhan-52 in lowlands.',
      },
    },
  },
  mustard: {
    id: 'mustard',
    name: { bn: 'সরিষা', en: 'Mustard (Shorisha)' },
    emoji: '🌼',
    season: { bn: 'রবি মৌসুম (শীতকাল)', en: 'Robi Season (Winter)' },
    plantingWindow: { bn: 'অক্টোবর – নভেম্বর', en: 'October – November' },
    harvestWindow: { bn: 'জানুয়ারি – ফেব্রুয়ারি', en: 'January – February' },
    idealPh: '5.8 – 7.5',
    idealTemp: '15°C – 25°C',
    durationDays: '80–95 Days',
    sensitivity: 'Moderate',
    sensitivityBn: 'মাঝারি সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. ঝুরঝুরে জমি ও বীজ বপন', en: '1. Fine Tilth & Sowing' },
        detail: {
          bn: 'বারি সরিষা-১৪ বা ১৭ জাতের বীজ বিঘা প্রতি ১ কেজি হারে সারি করে বা ছিটিয়ে বপন করুন।',
          en: 'Prepare fine soil tilth and sow BARI Sarisha-14 or 17 at 1kg per bigha in lines.',
        },
      },
      {
        title: { bn: '২. সালফার ও বোরন সার', en: '2. Sulfur & Boron Boost' },
        detail: {
          bn: 'তেল বৃদ্ধির জন্য জিপসাম (সালফার) ও বোরিক অ্যাসিড অবশ্যই শেষ চাষের সময় প্রয়োগ করুন।',
          en: 'Apply Gypsum (Sulfur) and Boric acid at final plowing to maximize oil content and pod setting.',
        },
      },
      {
        title: { bn: '৩. হালকা সেচ ও মৌমাছি পালন', en: '3. Light Irrigation & Pollination' },
        detail: {
          bn: 'ফুল আসার সময় একটি হালকা সেচ দিন। জমির পাশে মৌমাছির বাক্স রাখলে পরাগায়ন ও ফলন ২৫% বাড়ে।',
          en: 'Give one light irrigation at flowering. Placing bee boxes nearby increases pod set by 25%.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'শীতকাল সংক্ষিপ্ত হলে ও তাপমাত্রা দ্রুত বাড়লে সরিষার দানা ছোট হয়ে যায়।',
        en: 'Shorter, warmer winters accelerate maturity and reduce seed oil weight.',
      },
      heatEffect: {
        bn: '২৮°C এর বেশি তাপমাত্রায় ফুল ঝরে পড়ে এবং জাব পোকার আক্রমণ বাড়ে।',
        en: 'Temperatures above 28°C cause flower drop and increase aphid outbreaks.',
      },
      rainEffect: {
        bn: 'শীতকালীন অকাল বৃষ্টিতে শিকড় পচা রোগ হতে পারে।',
        en: 'Unseasonal winter rain can trigger root rot if drainage is poor.',
      },
      adaptation: {
        bn: 'অক্টোবরের শেষ সপ্তাহেই বপন সম্পন্ন করুন যাতে জানুয়ারির উষ্ণতার আগেই ফসল পরিপক্ব হয়।',
        en: 'Sow in late October so pods mature before February warming.',
      },
    },
  },
  potato: {
    id: 'potato',
    name: { bn: 'আলু', en: 'Potato' },
    emoji: '🥔',
    season: { bn: 'রবি মৌসুম (শীতকাল)', en: 'Robi Season (Winter)' },
    plantingWindow: { bn: 'নভেম্বর', en: 'November' },
    harvestWindow: { bn: 'ফেব্রুয়ারি – মার্চ', en: 'February – March' },
    idealPh: '5.5 – 6.5',
    idealTemp: '15°C – 22°C',
    durationDays: '85–95 Days',
    sensitivity: 'High',
    sensitivityBn: 'উচ্চ সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. বীজ শোধন ও সারিতে রোপণ', en: '1. Seed Treatment & Ridging' },
        detail: {
          bn: 'অঙ্কুরিত বীজ আলু ছত্রাকনাশক দিয়ে শোধন করে ৬০×২৫ সেমি দূরত্বে মাটির ভেলিতে রোপণ করুন।',
          en: 'Treat sprouted seed tubers and plant on 60×25 cm ridges in well-drained sandy-loam.',
        },
      },
      {
        title: { bn: '২. মাটি তোলা ও সার', en: '2. Earthing Up & Potassium' },
        detail: {
          bn: 'রোপণের ৩০–৩৫ দিন পর গোড়ায় মাটি তুলে দিন এবং এমওপি (পটাশ) ও ইউরিয়া উপরি প্রয়োগ করুন।',
          en: 'Earth up ridges at 30–35 DAP and side-dress Potassium (MoP) and Urea for tuber bulking.',
        },
      },
      {
        title: { bn: '৩. নাবি ধসা রোগ প্রতিরোধ', en: '3. Late Blight Prevention' },
        detail: {
          bn: 'কুয়াশাচ্ছন্ন আবহাওয়ায় নিয়মিত পাতা পরীক্ষা করুন এবং প্রয়োজনে অনুমোদিত ছত্রাকনাশক স্প্রে করুন।',
          en: 'Scout leaves during foggy weather and apply preventive fungicide against Late Blight.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'ঘন কুয়াশা ও আর্দ্র আবহাওয়ায় নাবি ধসা (Late Blight) রোগের ঝুঁকি দ্রুত বাড়ে।',
        en: 'Dense fog and humid spells sharply raise Late Blight fungal risk.',
      },
      heatEffect: {
        bn: 'রাতের তাপমাত্রা ২০°C এর উপরে থাকলে আলুর আকার ছোট হয়ে যায়।',
        en: 'Night temperatures above 20°C inhibit tuber formation and reduce size.',
      },
      rainEffect: {
        bn: 'ফেব্রুয়ারির বৃষ্টিতে ক্ষেতে পানি জমলে আলু পচে যাওয়ার সম্ভাবনা থাকে।',
        en: 'Late-winter rain causes waterlogging and soft rot if ridges are not drained.',
      },
      adaptation: {
        bn: 'বারি আলু-২৫ (অ্যাস্টেরিক্স) বা ধসা-প্রতিরোধী জাত নির্বাচন করে নভেম্বরের ১৫ তারিখের মধ্যে লাগান।',
        en: 'Plant blight-tolerant BARI Alu varieties by mid-November.',
      },
    },
  },
  wheat: {
    id: 'wheat',
    name: { bn: 'গম', en: 'Wheat' },
    emoji: '🌾',
    season: { bn: 'রবি মৌসুম (শীতকাল)', en: 'Robi Season (Winter)' },
    plantingWindow: { bn: '১৫ নভেম্বর – ৭ ডিসেম্বর', en: 'Nov 15 – Dec 7' },
    harvestWindow: { bn: 'মার্চ', en: 'March' },
    idealPh: '6.0 – 7.5',
    idealTemp: '16°C – 24°C',
    durationDays: '105–115 Days',
    sensitivity: 'High',
    sensitivityBn: 'উচ্চ সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. সঠিক সময়ে বপন', en: '1. Timely Sowing' },
        detail: {
          bn: 'তাপ-সহিষ্ণু বারি গম-৩২ বা বারি গম-৩৩ জাত বিঘা প্রতি ১৬ কেজি বীজ হারে সারিতে বপন করুন।',
          en: 'Sow heat-tolerant BARI Gom-32 or 33 in rows at 16 kg/bigha before December 7.',
        },
      },
      {
        title: { bn: '২. তিনটি গুরুত্বপূর্ণ সেচ', en: '2. Critical Irrigation Stages' },
        detail: {
          bn: 'বপনের ১৭–২১ দিনে (শিকড় গজানো), ৫০–৫৫ দিনে (শীষ বের হওয়া) এবং ৭৫–৮০ দিনে (দানা বাঁধা) সেচ দিন।',
          en: 'Irrigate at Crown Root Initiation (20 DAS), Booting (55 DAS), and Grain Filling (75 DAS).',
        },
      },
      {
        title: { bn: '৩. ব্লাস্ট রোগ নজরদারি', en: '3. Wheat Blast Monitoring' },
        detail: {
          bn: 'শীষ বের হওয়ার সময় উষ্ণ ও আর্দ্র আবহাওয়া থাকলে প্রতিরোধমূলক ছত্রাকনাশক ব্যবহার করুন।',
          en: 'Monitor spikes during warm humid spells and use blast-resistant varieties.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'ফাল্গুন-চৈত্র মাসে তাপমাত্রা বৃদ্ধি গমের দানা অপুষ্ট করে এবং ব্লাস্ট রোগ বাড়ায়।',
        en: 'Rising February–March heat shrivels grains and increases Wheat Blast risk.',
      },
      heatEffect: {
        bn: 'প্রত্যেক ১°C তাপমাত্রা বৃদ্ধিতে গমের ফলন প্রায় ৫–৭% হ্রাস পেতে পারে।',
        en: 'Each +1°C warming during grain fill can cut wheat yield by 5–7%.',
      },
      rainEffect: {
        bn: 'মাঘের শেষে বৃষ্টি ও আর্দ্রতা ছত্রাক সংক্রমণ বাড়ায়।',
        en: 'Late-winter humidity spikes spikelet fungal pressure.',
      },
      adaptation: {
        bn: 'নভেম্বরের মধ্যেই বপন শেষ করুন এবং বারি গম-৩৩ (ব্লাস্ট প্রতিরোধী) চাষ করুন।',
        en: 'Complete sowing in November using blast-resistant BARI Gom-33.',
      },
    },
  },
  jute: {
    id: 'jute',
    name: { bn: 'পাট', en: 'Jute (Golden Fiber)' },
    emoji: '🌿',
    season: { bn: 'খরিফ-১ (গ্রীষ্ম-প্রাকবর্ষা)', en: 'Kharif-1 (Pre-Monsoon)' },
    plantingWindow: { bn: 'মার্চ – এপ্রিল', en: 'March – April' },
    harvestWindow: { bn: 'জুলাই – আগস্ট', en: 'July – August' },
    idealPh: '6.0 – 7.5',
    idealTemp: '25°C – 36°C',
    durationDays: '110–125 Days',
    sensitivity: 'Low',
    sensitivityBn: 'সহনশীল ফসল',
    steps: [
      {
        title: { bn: '১. বীজ বপন ও আগাছা পরিষ্কার', en: '1. Sowing & Thinning' },
        detail: {
          bn: 'ও-৯৮৯৭ বা রবি-১ জাতের তোষা পাট সারিতে বপন করুন এবং ১৫–২০ দিন পর ঘন চারা পাতলা করে দিন।',
          en: 'Sow Tossa Jute (O-9897 or Robi-1) in lines and thin weak seedlings at 15–20 DAS.',
        },
      },
      {
        title: { bn: '২. সার ও যত্ন', en: '2. Top-Dressing' },
        detail: {
          bn: 'বপনের ৪৫ দিন পর বিঘা প্রতি ৬–৭ কেজি ইউরিয়া উপরি প্রয়োগ করলে আঁশের মান উন্নত হয়।',
          en: 'Top-dress 6–7 kg Urea per bigha at 45 DAS for tall, strong fiber growth.',
        },
      },
      {
        title: { bn: '৩. পাট পচানো (জাগ দেওয়া)', en: '3. Retting in Clean Water' },
        detail: {
          bn: 'পানি স্বল্পতা থাকলে রিবন রেটিং পদ্ধতিতে কম পানিতেই উজ্জ্বল সোনালি আঁশ তৈরি করুন।',
          en: 'If monsoon water is scarce, use ribbon retting to produce bright golden fiber.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'পাট তুলনামূলক তাপ-সহনশীল, তবে চৈত্রের তীব্র খরা ও পচানোর পানির অভাব চ্যালেঞ্জ তৈরি করে।',
        en: 'Jute tolerates heat well, but pre-monsoon drought and low retting water levels pose challenges.',
      },
      heatEffect: {
        bn: 'উষ্ণ আবহাওয়ায় পাট দ্রুত বাড়ে, তবে মাটিতে আর্দ্রতা না থাকলে অঙ্কুরোদগম কম হয়।',
        en: 'Warmth accelerates growth once established, though dry topsoil delays germination.',
      },
      rainEffect: {
        bn: 'বর্ষার বৃষ্টি কম হলে পাট জাগ দেওয়ার পানির সংকট দেখা দেয়।',
        en: 'Deficit July rainfall reduces pond/canal water needed for traditional retting.',
      },
      adaptation: {
        bn: 'হালকা প্রাক-বপন সেচ দিন এবং রিবন রেটিং প্রযুক্তি ব্যবহার করুন।',
        en: 'Give a light pre-sowing irrigation and adopt ribbon retting.',
      },
    },
  },
  mango: {
    id: 'mango',
    name: { bn: 'আম', en: 'Mango' },
    emoji: '🥭',
    season: { bn: 'বহুবর্ষজীবী (মুকুল: মাঘ–ফাল্গুন)', en: 'Perennial (Bloom: Jan–Feb)' },
    plantingWindow: { bn: 'জুন – জুলাই (চারা রোপণ)', en: 'June – July (Sapling)' },
    harvestWindow: { bn: 'মে – জুলাই', en: 'May – July' },
    idealPh: '5.5 – 7.0',
    idealTemp: '24°C – 35°C',
    durationDays: 'Perennial Orchard',
    sensitivity: 'Moderate',
    sensitivityBn: 'মাঝারি সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. বাগান ব্যবস্থাপনা ও সার', en: '1. Orchard Nutrition' },
        detail: {
          bn: 'বর্ষার শুরুতে ও শেষে গাছের বয়স অনুযায়ী জৈব সার, ইউরিয়া, টিএসপি ও পটাশ প্রয়োগ করুন।',
          en: 'Apply compost and NPK around the drip line at the start and end of monsoon.',
        },
      },
      {
        title: { bn: '২. মুকুল ও গুটি রক্ষা', en: '2. Blossom & Fruit Protection' },
        detail: {
          bn: 'হপার পোকা দমনে মুকুল ফোটার আগে এবং মটরদানা অবস্থায় দুইবার অনুমোদিত স্প্রে করুন।',
          en: 'Control mango hoppers before bloom and at pea-stage fruit set.',
        },
      },
      {
        title: { bn: '৩. ফ্রুট ব্যাগিং', en: '3. Fruit Bagging' },
        detail: {
          bn: 'ফল সংগ্রহের ৪০ দিন আগে ব্যাগিং করলে ফলের মাছি ও দাগ থেকে আম সম্পূর্ণ নিরাপদ থাকে।',
          en: 'Bag fruits 40 days before harvest to prevent fruit fly damage and improve export finish.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'কালবৈশাখী ঝড় ও দীর্ঘ তাপদাহে গুটি ঝরে পড়ার হার বেড়ে যাচ্ছে।',
        en: 'Intensifying Kalbaishakhi storms and April heatwaves increase premature fruit drop.',
      },
      heatEffect: {
        bn: '৪০°C+ তাপদাহে ছোট আম ঝরে পড়ে এবং গায়ে সানবার্ন হতে পারে।',
        en: 'Extreme >40°C heatwaves trigger fruit drop and sunburn.',
      },
      rainEffect: {
        bn: 'মুকুল অবস্থায় কুয়াশা বা বৃষ্টি হলে অ্যানথ্রাকনোজ রোগ হয়।',
        en: 'Unseasonal rain during flowering promotes anthracnose.',
      },
      adaptation: {
        bn: 'গ্রীষ্মে গাছের গোড়ায় নিয়মিত সেচ ও মালচিং দিন এবং ফ্রুট ব্যাগিং করুন।',
        en: 'Provide summer basin irrigation, mulching, and protective fruit bagging.',
      },
    },
  },
  tea: {
    id: 'tea',
    name: { bn: 'চা', en: 'Tea' },
    emoji: '🍃',
    season: { bn: 'বহুবর্ষজীবী (পাতা চয়ন: মার্চ–নভেম্বর)', en: 'Perennial (Flush: Mar–Nov)' },
    plantingWindow: { bn: 'জুন – আগস্ট', en: 'June – August' },
    harvestWindow: { bn: 'মার্চ – নভেম্বর', en: 'March – November' },
    idealPh: '4.5 – 5.5',
    idealTemp: '18°C – 30°C',
    durationDays: 'Perennial Plantation',
    sensitivity: 'High',
    sensitivityBn: 'উচ্চ সংবেদনশীল',
    steps: [
      {
        title: { bn: '১. অম্লীয় মাটি ও ছায়াগাছ', en: '1. Acidic Soil & Shade Trees' },
        detail: {
          bn: 'টিলার অম্লীয় মাটিতে (pH ৪.৫–৫.৫) পরিমিত ছায়াগাছ রোপণ করে চায়ের চারা লাগান।',
          en: 'Maintain acidic hill soil (pH 4.5–5.5) under filtered Albizia shade trees.',
        },
      },
      {
        title: { bn: '২. ছাঁটাই ও সার ব্যবস্থাপনা', en: '2. Pruning & Nutrition' },
        detail: {
          bn: 'শীতকালে হালকা ছাঁটাই সম্পন্ন করে বসন্তে নাইট্রোজেন ও পটাশ সার প্রয়োগ করুন।',
          en: 'Perform winter skiffing/pruning and apply Nitrogen and Potash at spring flush.',
        },
      },
      {
        title: { bn: '৩. কুঁড়ি ও দুটি পাতা সংগ্রহ', en: '3. Plucking Cycle' },
        detail: {
          bn: '৭–১০ দিন পরপর কচি দুটি পাতা ও একটি কুঁড়ি চয়ন করুন।',
          en: 'Pluck two leaves and a bud every 7–10 days during active growth.',
        },
      },
    ],
    weatherImpact: {
      summary: {
        bn: 'বসন্তে দীর্ঘ খরা ও ৩৪°C এর বেশি তাপমাত্রা প্রথম ফ্লাশের পাতা উৎপাদন কমিয়ে দেয়।',
        en: 'Spring dry spells and >34°C heat reduce first-flush leaf yield and quality.',
      },
      heatEffect: {
        bn: 'অতিরিক্ত তাপে চা পাতা কুঁকড়ে যায় এবং লাল মাকড়সার উপদ্রব বাড়ে।',
        en: 'Heat stress curls leaves and triggers red spider mite outbreaks.',
      },
      rainEffect: {
        bn: 'সিলেটে অতিবৃষ্টি ও টিলার মাটি ক্ষয় শিকড়ের ক্ষতি করতে পারে।',
        en: 'Extreme downpours can cause slope erosion if contour drains are blocked.',
      },
      adaptation: {
        bn: 'ছায়াগাছের ঘনত্ব বাড়ান এবং খরা মৌসুমে স্প্রিংকলার সেচ চালু করুন।',
        en: 'Increase shade canopy density and use sprinkler irrigation during dry months.',
      },
    },
  },
};

