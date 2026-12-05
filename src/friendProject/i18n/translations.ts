export type Lang = 'bn' | 'en';

export const TRANSLATIONS = {
  bn: {
    brand: 'কৃষক বন্ধু',
    brandSub: 'স্মার্ট কৃষি ও জলবায়ু',
    nav: {
      home: 'হোম',
      soilCrop: 'মাটি ও ফসল',
      weatherSeason: 'আবহাওয়া ও মৌসুম',
      map3d: '৩ডি জলবায়ু মানচিত্র',
      apiSource: 'এপিআই সেটিংস',
    },
    hero: {
      badge: 'বাংলাদেশ কৃষি ও জলবায়ু পর্যবেক্ষণ কেন্দ্র',
      title: 'আমার কৃষি কেন্দ্র',
      subtitle:
        'আপনার নিজ এলাকার মাটির গুণাগুণ জানুন, উপযুক্ত ফসল ও চাষাবাদ নির্দেশিকা পান এবং প্রতি বছরের জলবায়ু পরিবর্তনের সাথে সঠিক মৌসুমে ফসল রোপণ করুন।',
      ctaPrimary: 'কৃষি কেন্দ্র খুলুন',
      ctaSecondary: '৩ডি মানচিত্র খুলুন',
      telemetryLabel: 'জাতীয় তাপমাত্রা বৃদ্ধি',
      telemetryDesc: '১৯৯০ ভিত্তি থেকে গড় পরিবর্তন',
    },
    highlights: {
      eyebrow: 'মূল বৈশিষ্ট্যসমূহ',
      heading: 'কৃষকের হাতে বিজ্ঞান ও আবহাওয়ার তথ্য।',
      sub: 'নিজ এলাকার মাটি পরীক্ষা, ফসল নির্বাচন এবং জলবায়ু ঝুঁকি মোকাবিলার সহজ সমাধান।',
      cards: [
        {
          title: 'নিজ এলাকার মাটির তথ্য',
          desc: 'পিএইচ (pH), নাইট্রোজেন, ফসফরাস, পটাশিয়াম ও জৈব পদার্থের পরিমাণ দেখুন।',
        },
        {
          title: 'সেরা ফসল ও চাষ নির্দেশিকা',
          desc: 'মাটি অনুযায়ী উপযুক্ত ফসল বাছাই এবং বীজ বপন থেকে ফসল কাটা পর্যন্ত পূর্ণাঙ্গ গাইড।',
        },
        {
          title: 'মৌসুম ও আবহাওয়ার প্রভাব',
          desc: 'তাপদাহ, বৃষ্টিপাত ও লবণাক্ততা ফসলে কী প্রভাব ফেলবে এবং কোন মৌসুমে চাষ নিরাপদ তা জানুন।',
        },
        {
          title: '৩ডি বার্ষিক জলবায়ু মানচিত্র',
          desc: '১৯৯০ থেকে ২০২৬ পর্যন্ত প্রতিটি বিভাগের জলবায়ু পরিবর্তন লাইভ এপিআইয়ের মাধ্যমে দেখুন।',
        },
      ],
    },
    soilPage: {
      eyebrow: 'মাটি ও ফসল পরামর্শক',
      title: 'আপনার এলাকার মাটি ও উপযুক্ত ফসল',
      subtitle:
        'আপনার নিজ বিভাগ নির্বাচন করুন। মাটির উপাদান অনুযায়ী সেরা ফসল বেছে নিয়ে পূর্ণাঙ্গ চাষাবাদ নির্দেশিকা ও আবহাওয়ার প্রভাব দেখুন।',
      selectArea: 'আপনার নিজ এলাকা (বিভাগ) নির্বাচন করুন',
      soilProfile: 'মাটির উপাদান বিশ্লেষণ',
      soilType: 'মাটির ধরন',
      phLevel: 'মাটির অম্লতা (pH)',
      organicMatter: 'জৈব পদার্থ',
      moisture: 'আর্দ্রতা ধারণক্ষমতা',
      salinity: 'লবণাক্ততা',
      recommendedCrops: 'এই এলাকার জন্য সেরা ফসলসমূহ',
      selectCropHint: 'বিস্তারিত নির্দেশিকা ও আবহাওয়ার প্রভাব দেখতে যেকোনো ফসলে ক্লিক করুন',
      guidelineTitle: 'চাষাবাদ নির্দেশিকা',
      bestSeason: 'রোপণের সেরা মৌসুম',
      plantingWindow: 'উপযুক্ত সময়কাল',
      weatherImpactTitle: 'পরিবর্তনশীল আবহাওয়ার প্রভাব ও করণীয়',
      climateRiskLevel: 'জলবায়ু ঝুঁকির মাত্রা',
    },
    weatherPage: {
      eyebrow: 'আবহাওয়া ও মৌসুম নির্দেশিকা',
      title: 'জলবায়ু পরিবর্তন কীভাবে আপনার ফসলে প্রভাব ফেলছে',
      subtitle:
        'রবি, খরিফ-১ এবং খরিফ-২ মৌসুমে তাপমাত্রা বৃদ্ধি ও অসম বৃষ্টিপাতের সাথে খাপ খাইয়ে নেওয়ার সময়সূচি।',
      seasonalCalendar: 'বাংলাদেশ ফসল ও মৌসুম পঞ্জিকা',
      liveDivisionWeather: 'বিভাগভিত্তিক বর্তমান জলবায়ু ঝুঁকি',
    },
    mapPage: {
      eyebrow: 'ইন্টারেক্টিভ ৩ডি অ্যাটলাস',
      title: 'বাংলাদেশের জলবায়ু পরিবর্তন',
      subtitle:
        'প্রতি বছরের তাপমাত্রা, বৃষ্টিপাত, খরা ও বন্যার ঝুঁকি ৩ডি মানচিত্রে দেখুন এবং লাইভ এপিআই থেকে আপডেট করুন।',
      refreshYear: 'এপিআই রিফ্রেশ',
      selectedYear: 'নির্বাচিত বছর',
      meanTemp: 'গড় তাপমাত্রা',
      rainfall: 'বৃষ্টিপাত',
      seaLevel: 'সমুদ্রপৃষ্ঠ বৃদ্ধি',
    },
    footer: {
      rights: '© কৃষক বন্ধু · বাংলাদেশ কৃষি ও জলবায়ু প্ল্যাটফর্ম · ২০২৬',
    },
  },
  en: {
    brand: 'Krishok Bondhu',
    brandSub: 'কৃষক বন্ধু · Agri-Climate',
    nav: {
      home: 'Home',
      soilCrop: 'Soil & Crops',
      weatherSeason: 'Weather & Seasons',
      map3d: '3D Climate Map',
      apiSource: 'API Settings',
    },
    hero: {
      badge: 'Bangladesh Agri-Climate Observatory',
      title: 'My Farm Center',
      subtitle:
        'Inspect your native area’s soil nutrients, discover the best-suited crops with step-by-step farming guidelines, and see how shifting weather affects your planting season.',
      ctaPrimary: 'Open Farm Desk',
      ctaSecondary: 'Open 3D Map',
      telemetryLabel: 'National Mean Anomaly',
      telemetryDesc: 'Warming vs. 1990 Baseline',
    },
    highlights: {
      eyebrow: 'Core Highlights',
      heading: 'Science-backed farming & climate clarity.',
      sub: 'Built for Bangladeshi farmers to understand local soil contents, choose resilient crops, and time every season safely.',
      cards: [
        {
          title: 'Native Soil Contents',
          desc: 'Inspect local pH, Nitrogen (N), Phosphorus (P), Potassium (K), organic matter, and salinity.',
        },
        {
          title: 'Best Crop & Step Guide',
          desc: 'Get area-matched crop recommendations and a complete guide from land prep to harvest.',
        },
        {
          title: 'Weather & Season Impact',
          desc: 'See how heatwaves, monsoon shifts, or salinity affect your chosen crop and when to plant.',
        },
        {
          title: '3D Yearly Climate Map',
          desc: 'Explore 1990–2026 climate trends across all 8 divisions powered by live updatable APIs.',
        },
      ],
    },
    soilPage: {
      eyebrow: 'Soil & Crop Advisor',
      title: 'Your Native Soil & Best-Suited Crops',
      subtitle:
        'Select your home division in Bangladesh to inspect soil nutrients, pick a recommended crop, and view full guidelines plus shifting weather impacts.',
      selectArea: 'Select Your Native Area (Division)',
      soilProfile: 'Soil Content Analysis',
      soilType: 'Soil Type',
      phLevel: 'Soil pH',
      organicMatter: 'Organic Matter',
      moisture: 'Moisture Retention',
      salinity: 'Salinity',
      recommendedCrops: 'Best-Suited Crops for This Area',
      selectCropHint: 'Click any crop below to view its full cultivation guide and weather impact',
      guidelineTitle: 'Step-by-Step Cultivation Guide',
      bestSeason: 'Best Planting Season',
      plantingWindow: 'Optimal Window',
      weatherImpactTitle: 'How Shifting Weather Affects This Crop',
      climateRiskLevel: 'Climate Sensitivity',
    },
    weatherPage: {
      eyebrow: 'Weather & Seasonal Guide',
      title: 'How Shifting Weather Impacts Your Crops',
      subtitle:
        'Adapt your planting calendar across Robi, Kharif-1, and Kharif-2 seasons using division-level climate telemetry.',
      seasonalCalendar: 'Bangladesh Seasonal Crop Calendar',
      liveDivisionWeather: 'Division Climate Risk Snapshot',
    },
    mapPage: {
      eyebrow: 'Interactive 3D Atlas',
      title: 'Bangladesh Climate Trajectory',
      subtitle:
        'Explore yearly temperature, rainfall, drought, and flood shifts on the 3D map synced with live climate APIs.',
      refreshYear: 'Refresh API',
      selectedYear: 'Selected Year',
      meanTemp: 'Mean Temp',
      rainfall: 'Rainfall',
      seaLevel: 'Sea Level',
    },
    footer: {
      rights: '© Krishok Bondhu (কৃষক বন্ধু) · Bangladesh Agri-Climate · 2026',
    },
  },
} as const;

