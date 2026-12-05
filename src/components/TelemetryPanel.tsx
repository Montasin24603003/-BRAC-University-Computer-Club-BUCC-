import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Sprout,
  AlertTriangle,
  CloudRain,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Activity,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AgriAdvisory,
  BangladeshRegion,
  CustomMapPoint,
  LiveWeatherTelemetry,
} from '../types/agri';
import { SoilTelemetry } from '../services/soilApi';
import { useLanguage } from '../context/LanguageContext';

interface TelemetryPanelProps {
  region: BangladeshRegion | null;
  customPoint: CustomMapPoint | null;
  telemetry: LiveWeatherTelemetry | null;
  soil?: SoilTelemetry | null;
  advisory: AgriAdvisory | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function TelemetryPanel({
  region,
  customPoint,
  telemetry,
  soil,
  advisory,
  loading,
  error,
  onRefresh,
}: TelemetryPanelProps) {
  const { bn, t } = useLanguage();

  const title = region
    ? bn
      ? region.bnName
      : region.name
    : customPoint
    ? customPoint.placeName
    : t('Select a Region', 'একটি অঞ্চল বেছে নিন');

  const subtitle = region
    ? bn
      ? `${region.name} · ${region.division} বিভাগ`
      : `${region.bnName} · ${region.division} Division`
    : customPoint
    ? `${t('Custom GPS Pin', 'কাস্টম জিপিএস পিন')} · ${customPoint.lat.toFixed(4)}°N, ${customPoint.lng.toFixed(4)}°E`
    : t('Tap anywhere on the Bangladesh map', 'বাংলাদেশের মানচিত্রে যেকোনো স্থানে ক্লিক করুন');

  const scoreColor =
    (advisory?.overallScore ?? 0) >= 80
      ? 'text-emerald-700 border-emerald-500/40 bg-emerald-50'
      : (advisory?.overallScore ?? 0) >= 65
      ? 'text-amber-700 border-amber-500/40 bg-amber-50'
      : 'text-rose-700 border-rose-500/40 bg-rose-50';

  const pestBadgeStyle =
    advisory?.pestRisk.level === 'High'
      ? 'bg-rose-50 text-rose-900 border-rose-200'
      : advisory?.pestRisk.level === 'Moderate'
      ? 'bg-amber-50 text-amber-900 border-amber-200'
      : 'bg-emerald-50 text-emerald-900 border-emerald-200';

  return (
    <div className="flex h-[680px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#F7F8F5] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#D99B00]" />
              <h3 className="text-lg font-bold leading-tight text-[#141A17]">{title}</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title={t('Refresh live data', 'তথ্য হালনাগাদ করুন')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#141A17] hover:text-[#141A17] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('Sync', 'হালনাগাদ')}</span>
          </button>
        </div>

        {region && (
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700">
              {region.aez}
            </span>
            <span className="rounded-md bg-[#F4C430]/25 px-2 py-0.5 font-semibold text-[#141A17]">
              {t('Risk:', 'ঝুঁকি:')} {region.climateRisk}
            </span>
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-slate-700">
              pH {soil ? soil.ph : region.soilPh}
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <p className="font-semibold">{t('Connection Notice', 'সংযোগ বার্তা')}</p>
            <p className="mt-1 opacity-90">{error}</p>
          </div>
        )}

        {loading && !telemetry ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <RefreshCw className="h-7 w-7 animate-spin text-[#D99B00]" />
            <p className="text-sm font-semibold text-[#141A17]">
              {t('Fetching live weather & soil telemetry…', 'লাইভ আবহাওয়া ও মাটির তথ্য লোড হচ্ছে…')}
            </p>
          </div>
        ) : telemetry && advisory ? (
          <>
            {/* Suitability Banner */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F7F8F5] p-4">
              <div>
                <span className="inline-block rounded-sm bg-[#F4C430] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141A17]">
                  {advisory.activeSeason} {t('Season', 'মৌসুম')}
                </span>
                <p className="mt-1.5 text-sm font-bold text-[#141A17]">
                  {advisory.rating} {t('Farming Conditions', 'চাষাবাদ পরিবেশ')}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {telemetry.weatherLabel} · {t('Elev.', 'উচ্চতা')} {telemetry.elevation}m · {telemetry.fetchedAt}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {t('Source:', 'উৎস:')} {telemetry.source ?? 'Open-Meteo'}
                  {soil ? ` · ${soil.textureClass} (pH ${soil.ph})` : ''}
                </p>
              </div>
              <div
                className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 ${scoreColor}`}
              >
                <span className="text-xl font-extrabold leading-none">{advisory.overallScore}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider opacity-85">
                  {t('Score', 'স্কোর')}
                </span>
              </div>
            </div>

            {/* Live Weather & Soil Sensor Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <MetricTile
                icon={<Thermometer className="h-4 w-4 text-amber-600" />}
                label={t('Air Temp', 'তাপমাত্রা')}
                value={`${telemetry.temperature}°C`}
                sub={`${t('Feels', 'অনুভূত')} ${telemetry.apparentTemperature}°C`}
              />
              <MetricTile
                icon={<Droplets className="h-4 w-4 text-sky-600" />}
                label={t('Humidity', 'আর্দ্রতা')}
                value={`${telemetry.humidity}%`}
                sub={`${t('Rain', 'বৃষ্টি')} ${telemetry.precipitation} mm`}
              />
              <MetricTile
                icon={<Layers className="h-4 w-4 text-emerald-700" />}
                label={t('Soil Moisture', 'মাটির আর্দ্রতা')}
                value={`${Math.round(telemetry.soilMoisture * 100)}%`}
                sub={`${t('Soil', 'মাটি')} ${telemetry.soilTemp0cm}°C`}
              />
              <MetricTile
                icon={<Sun className="h-4 w-4 text-orange-500" />}
                label={t('ET₀ Evap', 'বাষ্পীভবন')}
                value={`${telemetry.evapotranspiration} mm`}
                sub={`UV ${telemetry.uvIndex}`}
              />
            </div>

            {/* Secondary telemetry strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5 text-slate-400" />
                {t('Wind:', 'বাতাস:')} <strong className="text-[#141A17]">{telemetry.windSpeed} km/h</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-slate-400" />
                AQI:{' '}
                <strong className="text-[#141A17]">
                  {telemetry.aqi !== null ? telemetry.aqi : 'N/A'}
                </strong>
              </span>
              <span className="flex items-center gap-1.5">
                <CloudRain className="h-3.5 w-3.5 text-slate-400" />
                {t('Cloud:', 'মেঘ:')} <strong className="text-[#141A17]">{telemetry.cloudCover}%</strong>
              </span>
            </div>

            {/* AI Irrigation & Pest Risk */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-800">
                    <Droplets className="h-3.5 w-3.5" /> {t('Irrigation', 'সেচ পরামর্শ')}
                  </span>
                  <span className="rounded border border-sky-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                    {advisory.irrigationAdvice.level}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {advisory.irrigationAdvice.detail}
                </p>
              </div>

              <div className={`rounded-xl border p-3.5 ${pestBadgeStyle}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                    <AlertTriangle className="h-3.5 w-3.5" /> {t('Pest & Disease', 'পোকা ও রোগ')}
                  </span>
                  <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
                    {advisory.pestRisk.level}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed opacity-90">
                  {advisory.pestRisk.detail}
                </p>
              </div>
            </div>

            {/* Crop Suitability Breakdown */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141A17]">
                  <Sprout className="h-4 w-4 text-emerald-700" />
                  {t('Crop Cultivation Suitability', 'ফসল চাষের উপযোগিতা')}
                </h4>
                <span className="text-[11px] text-slate-500">
                  {t('Live Estimate', 'আনুমানিক ম্যাচ')}
                </span>
              </div>
              <div className="space-y-2.5">
                {advisory.cropRecommendations.slice(0, 5).map((crop) => {
                  const barColor =
                    crop.score >= 80
                      ? 'bg-emerald-600'
                      : crop.score >= 65
                      ? 'bg-[#F4C430]'
                      : 'bg-rose-500';
                  return (
                    <div
                      key={crop.cropName}
                      className="rounded-lg border border-slate-200 bg-[#F7F8F5]/70 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#141A17]">{crop.cropName}</span>
                        <span className="font-bold text-slate-700">
                          {crop.score}% ·{' '}
                          <span
                            className={
                              crop.score >= 80
                                ? 'text-emerald-700'
                                : crop.score >= 65
                                ? 'text-amber-700'
                                : 'text-rose-600'
                            }
                          >
                            {crop.status}
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${crop.score}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500">{crop.reason}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Weather & Rainfall Forecast Chart */}
            <div className="rounded-xl border border-slate-200 bg-[#F7F8F5] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#141A17]">
                  {t('7-Day Temp (°C) & Rainfall (mm)', '৭ দিনের তাপমাত্রা (°C) ও বৃষ্টিপাত (মিমি)')}
                </h4>
                <span className="text-[10px] font-medium text-slate-500">Open-Meteo</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={telemetry.daily}
                    margin={{ top: 5, right: 4, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="dayName"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="temp"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis yAxisId="rain" orientation="right" hide />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#141a17',
                      }}
                    />
                    <Bar
                      yAxisId="rain"
                      dataKey="rainSum"
                      name="Rain (mm)"
                      fill="#0284c7"
                      radius={[4, 4, 0, 0]}
                      barSize={16}
                      fillOpacity={0.7}
                    />
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="tempMax"
                      name="Max °C"
                      stroke="#d97706"
                      strokeWidth={2.2}
                      dot={{ r: 3, fill: '#d97706' }}
                    />
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="tempMin"
                      name="Min °C"
                      stroke="#15803d"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: '#15803d' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Regional Soil & Field Insights */}
            <div className="rounded-xl border border-slate-200 bg-[#F7F8F5] p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141A17]">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                {t('Precision Field Insights', 'মাঠের বিশেষ পরামর্শ')}
              </h4>
              {region && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <strong className="text-[#141A17]">{t('Soil Profile:', 'মাটির ধরন:')}</strong> {region.soilType} ·{' '}
                  <strong className="text-[#141A17]">{t('Irrigation:', 'সেচ ব্যবস্থা:')}</strong> {region.irrigationType}
                </p>
              )}
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                {advisory.fieldInsights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D99B00]" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function MetricTile({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1.5 text-base font-bold text-[#141A17]">{value}</p>
      <p className="mt-0.5 text-[10px] text-slate-500">{sub}</p>
    </div>
  );
}
