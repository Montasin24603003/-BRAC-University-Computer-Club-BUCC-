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
  const title = region
    ? region.name
    : customPoint
    ? customPoint.placeName
    : 'Select a Region';

  const subtitle = region
    ? `${region.bnName} · ${region.division} Division`
    : customPoint
    ? `Custom GPS Pin · ${customPoint.lat.toFixed(4)}°N, ${customPoint.lng.toFixed(4)}°E`
    : 'Tap anywhere on the Bangladesh map';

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
    <div className="flex h-[680px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#F7F8F5] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#D99B00]" />
              <h3 className="text-lg font-bold text-[#141A17] leading-tight">{title}</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Refresh live Open-Meteo data"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#141A17] hover:text-[#141A17] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {region && (
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded bg-white px-2 py-0.5 font-medium text-slate-700 border border-slate-200">
              {region.aez}
            </span>
            <span className="rounded bg-[#F4C430]/25 px-2 py-0.5 font-semibold text-[#141A17]">
              Risk: {region.climateRisk}
            </span>
            <span className="rounded bg-slate-200/70 px-2 py-0.5 text-slate-700">
              pH {region.soilPh}
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
            <p className="font-semibold">Live API Warning</p>
            <p className="mt-1 opacity-90">{error}</p>
          </div>
        )}

        {loading && !telemetry ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <RefreshCw className="h-7 w-7 animate-spin text-[#D99B00]" />
            <p className="text-sm font-semibold text-[#141A17]">
              Fetching live weather & soil telemetry…
            </p>
            <p className="text-xs text-slate-500">
              Connecting to Open-Meteo Forecast & Air Quality API
            </p>
          </div>
        ) : telemetry && advisory ? (
          <>
            {/* Suitability Banner */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F7F8F5] p-4">
              <div>
                <span className="inline-block rounded-sm bg-[#F4C430] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141A17]">
                  {advisory.activeSeason} Season
                </span>
                <p className="mt-1.5 text-sm font-bold text-[#141A17]">
                  {advisory.rating} Farming Conditions
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {telemetry.weatherLabel} · Elev. {telemetry.elevation}m · Updated {telemetry.fetchedAt}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Source: {telemetry.source ?? 'Open-Meteo Forecast'}
                  {soil ? ` · Soil: ${soil.source} (pH ${soil.ph}, ${soil.textureClass})` : ''}
                </p>
              </div>
              <div
                className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 ${scoreColor}`}
              >
                <span className="text-xl font-extrabold leading-none">
                  {advisory.overallScore}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider opacity-85">
                  Score
                </span>
              </div>
            </div>

            {/* Live Weather & Soil Sensor Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <MetricTile
                icon={<Thermometer className="h-4 w-4 text-amber-600" />}
                label="Air Temp"
                value={`${telemetry.temperature}°C`}
                sub={`Feels ${telemetry.apparentTemperature}°C`}
              />
              <MetricTile
                icon={<Droplets className="h-4 w-4 text-sky-600" />}
                label="Humidity"
                value={`${telemetry.humidity}%`}
                sub={`Rain ${telemetry.precipitation} mm`}
              />
              <MetricTile
                icon={<Layers className="h-4 w-4 text-emerald-700" />}
                label="Soil Moisture"
                value={`${Math.round(telemetry.soilMoisture * 100)}%`}
                sub={`Soil ${telemetry.soilTemp0cm}°C`}
              />
              <MetricTile
                icon={<Sun className="h-4 w-4 text-orange-500" />}
                label="ET₀ Evap"
                value={`${telemetry.evapotranspiration} mm`}
                sub={`UV ${telemetry.uvIndex}`}
              />
            </div>

            {/* Secondary telemetry strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5 text-slate-400" />
                Wind: <strong className="text-[#141A17]">{telemetry.windSpeed} km/h</strong>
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
                Cloud: <strong className="text-[#141A17]">{telemetry.cloudCover}%</strong>
              </span>
            </div>

            {/* AI Irrigation & Pest Risk */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-800">
                    <Droplets className="h-3.5 w-3.5" /> Irrigation AI
                  </span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-800 border border-sky-200">
                    {advisory.irrigationAdvice.level}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {advisory.irrigationAdvice.detail}
                </p>
              </div>

              <div className={`rounded-lg border p-3.5 ${pestBadgeStyle}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                    <AlertTriangle className="h-3.5 w-3.5" /> Pest & Disease
                  </span>
                  <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
                    {advisory.pestRisk.level} Risk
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
                  Crop Cultivation Suitability
                </h4>
                <span className="text-[11px] text-slate-500">Live Weather Match</span>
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
                        <span className="font-bold text-[#141A17]">
                          {crop.cropName}
                        </span>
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
                  7-Day Temp (°C) & Rainfall (mm)
                </h4>
                <span className="text-[10px] font-medium text-slate-500">
                  Open-Meteo Forecast
                </span>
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
                Precision Field Insights
              </h4>
              {region && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <strong className="text-[#141A17]">Soil Profile:</strong> {region.soilType} ·{' '}
                  <strong className="text-[#141A17]">Irrigation:</strong> {region.irrigationType}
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
