import {
  BangladeshRegion,
  DailyForecast,
  LiveWeatherTelemetry,
  RegionQuickWeather,
} from '../types/agri';

export function getWeatherLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code === 45 || code === 48) return 'Fog / Mist';
  if (code >= 51 && code <= 57) return 'Light Drizzle';
  if (code >= 61 && code <= 65) return 'Rain Showers';
  if (code >= 66 && code <= 67) return 'Freezing Rain';
  if (code >= 80 && code <= 82) return 'Heavy Rain Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Variable Clouds';
}

function getShortDayName(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Fetches live agricultural weather + soil telemetry + 7-day forecast from Open-Meteo
 * and live air quality from Open-Meteo Air Quality API (100% client-side, no API key required).
 */
export async function fetchPointTelemetry(
  lat: number,
  lng: number
): Promise<LiveWeatherTelemetry> {
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,surface_pressure,cloud_cover` +
    `&hourly=soil_temperature_0cm,soil_moisture_0_to_1cm,uv_index,et0_fao_evapotranspiration` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration,uv_index_max` +
    `&timezone=Asia%2FDhaka&forecast_days=7`;

  const aqiUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
    `&current=us_aqi,pm2_5&timezone=Asia%2FDhaka`;

  const [weatherRes, aqiRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(aqiUrl).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error(`Open-Meteo Weather API error (${weatherRes.status})`);
  }

  const weatherData = await weatherRes.json();
  let aqi: number | null = null;
  let pm25: number | null = null;

  if (aqiRes && aqiRes.ok) {
    try {
      const aqiData = await aqiRes.json();
      aqi = aqiData?.current?.us_aqi ?? null;
      pm25 = aqiData?.current?.pm2_5 ?? null;
    } catch {
      // Optional telemetry, ignore parse failures
    }
  }

  const cur = weatherData.current;
  // Find current hour index (fallback to 12:00 / index 0)
  const currentTimePrefix = typeof cur?.time === 'string' ? cur.time.slice(0, 13) : '';
  const hourlyTimes: string[] = weatherData?.hourly?.time ?? [];
  let hourIdx = hourlyTimes.findIndex((t) => t.startsWith(currentTimePrefix));
  if (hourIdx < 0) hourIdx = 0;

  const soilTemp0cm = Number(weatherData?.hourly?.soil_temperature_0cm?.[hourIdx] ?? cur.temperature_2m);
  const soilMoisture = Number(weatherData?.hourly?.soil_moisture_0_to_1cm?.[hourIdx] ?? 0.25);
  const uvIndex = Number(weatherData?.hourly?.uv_index?.[hourIdx] ?? 3.5);
  const hourlyEt0 = Number(weatherData?.hourly?.et0_fao_evapotranspiration?.[hourIdx] ?? 0.15);

  const dailyTimes: string[] = weatherData?.daily?.time ?? [];
  const daily: DailyForecast[] = dailyTimes.map((dateStr: string, i: number) => ({
    date: dateStr,
    dayName: getShortDayName(dateStr, i),
    tempMax: Math.round(weatherData.daily.temperature_2m_max?.[i] ?? 30),
    tempMin: Math.round(weatherData.daily.temperature_2m_min?.[i] ?? 20),
    rainSum: Number((weatherData.daily.precipitation_sum?.[i] ?? 0).toFixed(1)),
    rainProb: Math.round(weatherData.daily.precipitation_probability_max?.[i] ?? 0),
    evapotranspiration: Number((weatherData.daily.et0_fao_evapotranspiration?.[i] ?? 3.5).toFixed(2)),
    uvMax: Number((weatherData.daily.uv_index_max?.[i] ?? 6).toFixed(1)),
    weatherCode: Number(weatherData.daily.weather_code?.[i] ?? 0),
  }));

  const dailyEt0 = daily[0]?.evapotranspiration ?? Number((hourlyEt0 * 24).toFixed(2));

  return {
    lat,
    lng,
    elevation: Math.round(weatherData.elevation ?? 10),
    temperature: Number(cur.temperature_2m.toFixed(1)),
    apparentTemperature: Number(cur.apparent_temperature.toFixed(1)),
    humidity: Math.round(cur.relative_humidity_2m),
    precipitation: Number((cur.precipitation ?? 0).toFixed(1)),
    windSpeed: Number((cur.wind_speed_10m ?? 0).toFixed(1)),
    surfacePressure: Math.round(cur.surface_pressure ?? 1012),
    cloudCover: Math.round(cur.cloud_cover ?? 0),
    weatherCode: Number(cur.weather_code ?? 0),
    weatherLabel: getWeatherLabel(Number(cur.weather_code ?? 0)),
    soilTemp0cm: Number(soilTemp0cm.toFixed(1)),
    soilMoisture: Number(soilMoisture.toFixed(3)),
    evapotranspiration: dailyEt0,
    uvIndex: Number(uvIndex.toFixed(1)),
    aqi,
    pm25: pm25 !== null ? Number(pm25.toFixed(1)) : null,
    daily,
    fetchedAt: new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    source: 'Open-Meteo Forecast & Air Quality API',
    isFallback: false,
  };
}

export function getSamplePointTelemetry(lat: number, lng: number): LiveWeatherTelemetry {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    return {
      date: iso,
      dayName: getShortDayName(iso, i),
      tempMax: 27 + (i % 3),
      tempMin: 17 + (i % 2),
      rainSum: i === 3 ? 4.2 : 0,
      rainProb: i === 3 ? 40 : 10,
      evapotranspiration: 3.1,
      uvMax: 5.8,
      weatherCode: i === 3 ? 61 : 1,
    };
  });
  return {
    lat,
    lng,
    elevation: 14,
    temperature: 23.5,
    apparentTemperature: 24.0,
    humidity: 72,
    precipitation: 0,
    windSpeed: 6.2,
    surfacePressure: 1014,
    cloudCover: 20,
    weatherCode: 1,
    weatherLabel: 'Partly Cloudy (Sample)',
    soilTemp0cm: 21.8,
    soilMoisture: 0.24,
    evapotranspiration: 3.1,
    uvIndex: 4.5,
    aqi: null,
    pm25: null,
    daily: days,
    fetchedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    source: 'Offline Sample Baseline (No Live Connection)',
    isFallback: true,
  };
}

/**
 * Batch fetches live weather for all Bangladesh regions in a single Open-Meteo call.
 */
export async function fetchAllRegionsQuickWeather(
  regions: BangladeshRegion[]
): Promise<Record<string, RegionQuickWeather>> {
  const lats = regions.map((r) => r.lat.toFixed(4)).join(',');
  const lngs = regions.map((r) => r.lng.toFixed(4)).join(',');

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
    `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code` +
    `&hourly=soil_moisture_0_to_1cm&forecast_days=1&timezone=Asia%2FDhaka`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Batch Open-Meteo error (${res.status})`);
  }

  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];
  const map: Record<string, RegionQuickWeather> = {};

  regions.forEach((region, idx) => {
    const item = list[idx];
    if (!item?.current) return;
    const temp = Number(item.current.temperature_2m ?? 26);
    const humidity = Math.round(item.current.relative_humidity_2m ?? 70);
    const precipitation = Number(item.current.precipitation ?? 0);
    const weatherCode = Number(item.current.weather_code ?? 0);
    const soilMoisture = Number(item.hourly?.soil_moisture_0_to_1cm?.[12] ?? 0.28);

    // Quick suitability score (0 - 100)
    let score = 88;
    if (temp > 35 || temp < 12) score -= 22;
    else if (temp > 32 || temp < 15) score -= 10;
    if (humidity > 92 || humidity < 35) score -= 12;
    if (precipitation > 15) score -= 18;
    else if (precipitation > 5) score -= 7;
    if (soilMoisture < 0.14) score -= 12;
    else if (soilMoisture > 0.45) score -= 8;
    if (weatherCode >= 95) score -= 15;

    map[region.id] = {
      regionId: region.id,
      temperature: Number(temp.toFixed(1)),
      humidity,
      precipitation: Number(precipitation.toFixed(1)),
      weatherCode,
      soilMoisture: Number(soilMoisture.toFixed(3)),
      suitabilityScore: Math.max(35, Math.min(98, Math.round(score))),
    };
  });

  return map;
}

/**
 * Reverse geocodes any clicked coordinate on the Bangladesh map via OpenStreetMap Nominatim API.
 */
export async function reverseGeocodePoint(
  lat: number,
  lng: number
): Promise<{ placeName: string; districtHint?: string }> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(
      5
    )}&lon=${lng.toFixed(5)}&accept-language=en`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error('Geocoding failed');
    const data = await res.json();
    const addr = data.address ?? {};
    const primary =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state_district ||
      addr.suburb ||
      'Bangladesh Field';
    const secondary = addr.state_district || addr.state || '';
    const placeName =
      secondary && secondary !== primary ? `${primary}, ${secondary}` : primary;
    return {
      placeName,
      districtHint: addr.state_district || addr.state,
    };
  } catch {
    return {
      placeName: `Field (${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E)`,
    };
  }
}
