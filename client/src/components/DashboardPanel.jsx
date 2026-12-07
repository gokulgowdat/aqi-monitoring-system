import { useState } from 'react';
import {
  MapPin,
  Wind,
  Droplets,
  Gauge,
  Sun,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Download,
  Activity,
  LineChart,
  Sparkles,
  Radio,
  Satellite,
} from 'lucide-react';
import {
  REFERENCE_STANDARDS,
  getAqiMeta,
  getDominantPollutant,
  getWeatherInfo,
} from '../utils/airQuality';
import { exportAirQualityCsv } from '../utils/exportCsv';
import TrendCharts from './TrendCharts';
import AiAdvisor from './AiAdvisor';

export default function DashboardPanel({ pin, envData, loading, error, onRefresh }) {
  const [collapsed, setCollapsed] = useState(false);
  const [standard, setStandard] = useState('who');
  const [activeTab, setActiveTab] = useState('overview');

  const currentAq = envData?.airQuality?.current;
  const currentWeather = envData?.weather?.current;
  const dailyWeather = envData?.weather?.daily;
  const groundStation = envData?.groundStation;

  const displayAqi = groundStation ? groundStation.aqi : currentAq?.us_aqi;
  const aqiMeta = getAqiMeta(displayAqi);
  const dominant = getDominantPollutant(currentAq, standard);
  const activeStandard = REFERENCE_STANDARDS[standard];
  const weatherInfo = getWeatherInfo(currentWeather?.weather_code);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed top-4 right-4 z-[1000] flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/85 px-4 py-2.5 text-left shadow-2xl backdrop-blur-xl transition hover:border-cyan-400/50"
      >
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold"
          style={{ backgroundColor: aqiMeta.bg, color: aqiMeta.color }}
        >
          {displayAqi ?? '--'}
        </span>
        <div>
          <p className="text-sm font-semibold text-white">{pin.name}</p>
          <p className="text-xs text-slate-400">{aqiMeta.label} &middot; Expand Panel</p>
        </div>
        <ChevronLeft className="h-4 w-4 text-slate-400" />
      </button>
    );
  }

  return (
    <aside className="fixed top-4 right-4 z-[1000] flex max-h-[calc(100vh-2rem)] w-[420px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-950/85 shadow-2xl backdrop-blur-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-white/10 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-white">
            <MapPin className="h-4 w-4 shrink-0 text-cyan-400" />
            <h2 className="truncate text-base font-semibold">{pin.name}</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {pin.lat.toFixed(4)}°, {pin.lon.toFixed(4)}°
            {envData?.fetchedAt && ` · Updated ${envData.fetchedAt}`}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => exportAirQualityCsv(pin, envData)}
            disabled={!envData}
            title="Export hourly dataset as CSV"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-emerald-400 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={onRefresh}
            title="Refresh live data"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-cyan-300"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
          <button
            onClick={() => setCollapsed(true)}
            title="Collapse panel"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 bg-slate-950/40 px-4 py-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition ${
            activeTab === 'overview'
              ? 'bg-white/15 text-white shadow'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <Activity className="h-3.5 w-3.5 text-cyan-400" />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('trends')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition ${
            activeTab === 'trends'
              ? 'bg-white/15 text-white shadow'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <LineChart className="h-3.5 w-3.5 text-cyan-400" />
          Trends
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition ${
            activeTab === 'ai'
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40 shadow'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          AI Advisor
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading && !envData ? (
          <div className="space-y-3 py-6">
            <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-44 animate-pulse rounded-2xl bg-white/5" />
          </div>
        ) : activeTab === 'trends' ? (
          <TrendCharts airQuality={envData?.airQuality} standard={standard} />
        ) : activeTab === 'ai' ? (
          <AiAdvisor pin={pin} envData={envData} standard={standard} />
        ) : (
          <>
            {/* 1. Hero Live AQI Card (Hybrid Ground Station + Regional Model) */}
            <div
              className="rounded-2xl border border-white/10 p-4"
              style={{ background: `linear-gradient(135deg, ${aqiMeta.bg}, rgba(15,23,42,0.75))` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    {groundStation ? 'Live Ground Station AQI' : 'Live US EPA AQI (Model)'}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-5xl font-extrabold tracking-tight" style={{ color: aqiMeta.color }}>
                      {displayAqi ?? '--'}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: aqiMeta.bg, color: aqiMeta.color }}
                    >
                      {aqiMeta.label}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 text-right">
                  <div className="rounded-xl border border-white/10 bg-slate-950/50 px-2.5 py-1">
                    <p className="text-[9px] text-slate-400 uppercase">
                      {groundStation ? 'Regional Model' : 'EU AQI'}
                    </p>
                    <p className="text-sm font-bold text-slate-100">
                      {groundStation ? (currentAq?.us_aqi ?? '--') : (currentAq?.european_aqi ?? '--')}
                    </p>
                  </div>
                  {groundStation && (
                    <div className="rounded-xl border border-white/10 bg-slate-950/50 px-2.5 py-1">
                      <p className="text-[9px] text-slate-400 uppercase">EU AQI</p>
                      <p className="text-sm font-bold text-slate-100">{currentAq?.european_aqi ?? '--'}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Data Source Telemetry Pill */}
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                {groundStation ? (
                  <>
                    <Radio className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate">
                      Sensor: <strong className="text-white">{groundStation.stationName}</strong> (
                      {groundStation.distanceKm.toFixed(1)} km)
                    </span>
                  </>
                ) : (
                  <>
                    <Satellite className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span>Open-Meteo Global Satellite & Atmospheric Model</span>
                  </>
                )}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-200/90">{aqiMeta.advice}</p>

              {dominant.ratio > 0 && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-950/50 px-3 py-2 text-xs">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
                  <span className="text-slate-300">
                    Primary driver: <strong className="text-white">{dominant.label}</strong> ({dominant.value.toFixed(1)}{' '}
                    {dominant.unit} &mdash; {(dominant.ratio * 100).toFixed(0)}% of {activeStandard.name} limit)
                  </span>
                </div>
              )}
            </div>

            {/* 2. Reference Limit Comparison (WHO 2021 vs India CPCB) */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
                    Reference Limit Comparison
                  </h3>
                  <p className="text-[11px] text-slate-400">{activeStandard.subtitle}</p>
                </div>

                <div className="flex rounded-xl border border-white/10 bg-slate-950/70 p-0.5 text-[11px]">
                  {Object.entries(REFERENCE_STANDARDS).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => setStandard(key)}
                      className={`rounded-lg px-2 py-1 font-semibold transition ${
                        standard === key ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cfg.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {Object.entries(activeStandard.limits).map(([key, meta]) => {
                  const raw = currentAq?.[key];
                  const val = typeof raw === 'number' ? raw : 0;
                  const pct = (val / meta.limit) * 100;
                  const exceeds = val > meta.limit;
                  const barWidth = Math.min(pct, 100);

                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-100">{meta.label}</span>
                          <span className="text-[10px] text-slate-500">({meta.period})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-200">
                            {raw != null ? val.toFixed(1) : '--'}{' '}
                            <span className="text-slate-500">/ {meta.limit} {meta.unit}</span>
                          </span>
                          {exceeds ? (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              {pct.toFixed(0)}%
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              OK
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor: exceeds ? '#ef4444' : pct > 75 ? '#f59e0b' : '#10b981',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Live Weather & 5-Day Forecast */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
                    Weather & Dispersion
                  </h3>
                  <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-white">
                    <span>{weatherInfo.icon}</span>
                    <span>{currentWeather?.temperature_2m?.toFixed(1) ?? '--'}°C</span>
                    <span className="text-xs font-normal text-slate-400">{weatherInfo.label}</span>
                  </p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  Feels like{' '}
                  <span className="font-semibold text-slate-200">
                    {currentWeather?.apparent_temperature?.toFixed(0) ?? '--'}°C
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                <MetricTile icon={Wind} label="Wind" value={`${currentWeather?.wind_speed_10m ?? '--'} km/h`} />
                <MetricTile icon={Droplets} label="Humidity" value={`${currentWeather?.relative_humidity_2m ?? '--'}%`} />
                <MetricTile icon={Sun} label="UV Index" value={currentAq?.uv_index?.toFixed(1) ?? '--'} />
                <MetricTile icon={Gauge} label="Pressure" value={`${Math.round(currentWeather?.surface_pressure ?? 0)} hPa`} />
              </div>

              {dailyWeather?.time && (
                <div className="mt-3 grid grid-cols-5 gap-1.5 border-t border-white/10 pt-3">
                  {dailyWeather.time.slice(0, 5).map((dateStr, i) => {
                    const day = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
                    const info = getWeatherInfo(dailyWeather.weather_code[i]);
                    return (
                      <div
                        key={dateStr}
                        className="flex flex-col items-center rounded-xl bg-slate-950/50 py-2 text-center"
                      >
                        <span className="text-[10px] font-medium text-slate-400">{i === 0 ? 'Today' : day}</span>
                        <span className="my-1 text-base">{info.icon}</span>
                        <span className="text-[11px] font-semibold text-slate-100">
                          {Math.round(dailyWeather.temperature_2m_max[i])}°
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {Math.round(dailyWeather.temperature_2m_min[i])}°
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

function MetricTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-slate-950/50 px-2 py-2 text-center">
      <Icon className="mx-auto mb-1 h-3.5 w-3.5 text-cyan-400" />
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="mt-0.5 text-[11px] font-semibold text-slate-100">{value}</p>
    </div>
  );
}