import { CROP_DATABASE } from '../data/bangladeshRegions';
import {
  AgriAdvisory,
  BangladeshRegion,
  BangladeshSeason,
  CropSuitabilityResult,
  LiveWeatherTelemetry,
} from '../types/agri';

export function getCurrentBangladeshSeason(date = new Date()): BangladeshSeason {
  const month = date.getMonth() + 1; // 1 - 12
  if (month >= 11 || month <= 2) return 'Rabi';
  if (month >= 3 && month <= 6) return 'Kharif-1';
  return 'Kharif-2';
}

export function getSeasonDescription(season: BangladeshSeason): string {
  switch (season) {
    case 'Rabi':
      return 'Winter / Dry Season (Nov – Feb): Ideal for Boro Rice, Potato, Wheat, Mustard & Winter Vegetables.';
    case 'Kharif-1':
      return 'Pre-Monsoon Season (Mar – Jun): Ideal for Aus Rice, Jute, Mango, Litchi & Summer Vegetables.';
    case 'Kharif-2':
      return 'Monsoon Season (Jul – Oct): Ideal for Aman Rice, Rain-fed Crops & Floodplain Cultivation.';
  }
}

export function generateAgriAdvisory(
  telemetry: LiveWeatherTelemetry,
  region: BangladeshRegion | null
): AgriAdvisory {
  const activeSeason = getCurrentBangladeshSeason();
  const next3DaysRain = telemetry.daily
    .slice(0, 3)
    .reduce((acc, d) => acc + d.rainSum, 0);

  // 1. Evaluate crops (prioritize region's primary crops, plus general seasonal crops)
  const candidateCropNames = region
    ? Array.from(
        new Set([
          ...region.primaryCrops,
          ...(activeSeason === 'Rabi'
            ? ['Boro Rice', 'Potato', 'Wheat', 'Winter Vegetables']
            : activeSeason === 'Kharif-1'
            ? ['Jute', 'Maize', 'Mango']
            : ['Aman Rice', 'Winter Vegetables']),
        ])
      )
    : Object.keys(CROP_DATABASE).slice(0, 6);

  const cropRecommendations: CropSuitabilityResult[] = candidateCropNames
    .map((cropName) => {
      const crop = CROP_DATABASE[cropName];
      if (!crop) return null;

      let score = 92;
      const reasons: string[] = [];

      // Temperature check
      if (
        telemetry.temperature >= crop.idealTempMin &&
        telemetry.temperature <= crop.idealTempMax
      ) {
        reasons.push(`Temp (${telemetry.temperature}°C) in optimal range`);
      } else {
        const diff =
          telemetry.temperature < crop.idealTempMin
            ? crop.idealTempMin - telemetry.temperature
            : telemetry.temperature - crop.idealTempMax;
        score -= Math.min(35, Math.round(diff * 4.5));
        reasons.push(
          telemetry.temperature < crop.idealTempMin
            ? `Cooler than ideal (${crop.idealTempMin}–${crop.idealTempMax}°C)`
            : `Warmer than ideal (${crop.idealTempMin}–${crop.idealTempMax}°C)`
        );
      }

      // Humidity check
      if (
        telemetry.humidity < crop.idealHumidityMin ||
        telemetry.humidity > crop.idealHumidityMax
      ) {
        score -= 10;
      }

      // Season match bonus/penalty
      const seasonMatch =
        crop.season === 'Year-round' || crop.season === activeSeason;
      if (!seasonMatch) {
        score -= 14;
        reasons.push(`Off-peak for ${activeSeason} season`);
      }

      // Soil moisture vs water need
      if (crop.waterNeed === 'High' && telemetry.soilMoisture < 0.18 && next3DaysRain < 5) {
        score -= 10;
        reasons.push('Needs active irrigation');
      } else if (crop.waterNeed === 'Low' && telemetry.soilMoisture > 0.42) {
        score -= 12;
        reasons.push('Watch for root waterlogging');
      }

      const clamped = Math.max(25, Math.min(99, Math.round(score)));
      const status: CropSuitabilityResult['status'] =
        clamped >= 80
          ? 'Optimal'
          : clamped >= 65
          ? 'Good'
          : clamped >= 48
          ? 'Caution'
          : 'Unsuitable';

      return {
        cropName,
        score: clamped,
        status,
        reason: reasons.slice(0, 2).join(' · ') || 'Favorable field conditions',
        seasonMatch,
      };
    })
    .filter((item): item is CropSuitabilityResult => item !== null)
    .sort((a, b) => b.score - a.score);

  // 2. Irrigation Advisory based on soil moisture, ET0, and 3-day rain forecast
  let irrigationAdvice: AgriAdvisory['irrigationAdvice'];
  if (next3DaysRain >= 20 || telemetry.soilMoisture >= 0.4) {
    irrigationAdvice = {
      level: 'No Irrigation Needed',
      detail: `Soil moisture (${Math.round(
        telemetry.soilMoisture * 100
      )}%) and forecasted 3-day rainfall (${next3DaysRain.toFixed(
        1
      )} mm) are sufficient. Ensure field drainage channels stay clear.`,
    };
  } else if (telemetry.soilMoisture < 0.16 && next3DaysRain < 4) {
    irrigationAdvice = {
      level: 'Urgent Irrigation',
      detail: `Surface soil moisture is low (${Math.round(
        telemetry.soilMoisture * 100
      )}%) with ET₀ at ${telemetry.evapotranspiration} mm/day. Schedule early-morning drip or AWD irrigation.`,
    };
  } else if (telemetry.soilMoisture < 0.26 && next3DaysRain < 8) {
    irrigationAdvice = {
      level: 'Standard Irrigation',
      detail: `Moderate soil moisture (${Math.round(
        telemetry.soilMoisture * 100
      )}%). Apply Alternate Wetting & Drying (AWD) irrigation within 24–48 hours to optimize water use.`,
    };
  } else {
    irrigationAdvice = {
      level: 'Light Irrigation',
      detail: `Balanced topsoil moisture (${Math.round(
        telemetry.soilMoisture * 100
      )}%). Light supplemental watering recommended only for shallow-rooted vegetables.`,
    };
  }

  // 3. Pest & Disease Risk
  let pestRisk: AgriAdvisory['pestRisk'];
  if (telemetry.humidity >= 82 && telemetry.temperature >= 20 && telemetry.temperature <= 31) {
    pestRisk = {
      level: 'High',
      detail:
        'High humidity + warm temperatures elevate fungal blast, sheath blight, and late blight (potato) risk. Scout lower leaves early morning.',
    };
  } else if (telemetry.humidity >= 68 || (telemetry.temperature > 32 && telemetry.humidity < 50)) {
    pestRisk = {
      level: 'Moderate',
      detail:
        telemetry.temperature > 32
          ? 'Warm, dry conditions favor aphids, thrips, and spider mites. Monitor tender shoots.'
          : 'Moderate moisture favors leaf-folder and stem borer activity. Use pheromone traps for early detection.',
    };
  } else {
    pestRisk = {
      level: 'Low',
      detail:
        'Current temperature and humidity profile keep major fungal and insect outbreak pressure low.',
    };
  }

  // 4. Overall Suitability Score
  const avgTopCrops =
    cropRecommendations.length > 0
      ? cropRecommendations
          .slice(0, 3)
          .reduce((sum, c) => sum + c.score, 0) /
        Math.min(3, cropRecommendations.length)
      : 78;

  let overallScore = Math.round(avgTopCrops);
  if (telemetry.windSpeed > 30) overallScore -= 12;
  if (telemetry.weatherCode >= 95) overallScore -= 10;
  overallScore = Math.max(30, Math.min(98, overallScore));

  const rating: AgriAdvisory['rating'] =
    overallScore >= 82
      ? 'Excellent'
      : overallScore >= 68
      ? 'Good'
      : overallScore >= 52
      ? 'Moderate'
      : 'Challenging';

  // 5. Actionable Field Insights
  const fieldInsights: string[] = [
    `Active Bangladesh Season: ${activeSeason} — ${getSeasonDescription(activeSeason)}`,
    `Topsoil temperature is ${telemetry.soilTemp0cm}°C with ${telemetry.evapotranspiration} mm/day FAO evapotranspiration.`,
  ];

  if (region) {
    fieldInsights.push(
      `${region.name} (${region.aez}): ${region.cultivationHighlight}`
    );
    if (region.climateRisk === 'Flash Flood') {
      fieldInsights.push(
        'Haor / Flash-Flood Zone: Monitor 7-day upstream rainfall closely to plan early harvesting.'
      );
    } else if (region.climateRisk === 'Salinity') {
      fieldInsights.push(
        'Coastal Salinity Zone: Prioritize BRRI dhan47/67/97 salt-tolerant cultivars and rainwater harvesting.'
      );
    } else if (region.climateRisk === 'Drought') {
      fieldInsights.push(
        'Barind / Drought-Prone Zone: Apply mulching and precision drip scheduling to minimize evaporation loss.'
      );
    }
  } else {
    fieldInsights.push(
      'Custom GPS pin selected: Live satellite weather & soil moisture telemetry loaded directly from Open-Meteo.'
    );
  }

  return {
    overallScore,
    rating,
    activeSeason,
    irrigationAdvice,
    pestRisk,
    cropRecommendations,
    fieldInsights,
  };
}
