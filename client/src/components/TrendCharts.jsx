import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { REFERENCE_STANDARDS } from '../utils/airQuality';

const METRICS = [
  { key: 'us_aqi', label: 'US AQI', unit: 'AQI', color: '#22d3ee' },
  { key: 'pm2_5', label: 'PM2.5', unit: 'µg/m³', color: '#f97316' },
  { key: 'pm10', label: 'PM10', unit: 'µg/m³', color: '#eab308' },
  { key: 'nitrogen_dioxide', label: 'NO₂', unit: 'µg/m³', color: '#a855f7' },
  { key: 'ozone', label: 'O₃', unit: 'µg/m³', color: '#38bdf8' },
  { key: 'sulphur_dioxide', label: 'SO₂', unit: 'µg/m³', color: '#ec4899' },
];

const RANGES = [
  { id: 'past24', label: 'Past 24h' },
  { id: 'next48', label: 'Next 48h' },
  { id: 'all5d', label: '5-Day' },
];

function CustomTooltip({ active, payload, unit, metricLabel }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const value = payload[0].value;

  return (
    <div className="rounded-xl border border-white/15 bg-slate-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-medium text-slate-400">{point.fullTime}</p>
      <p className="mt-0.5 text-sm font-bold text-white">
        {metricLabel}: <span className="text-cyan-300">{value != null ? Number(value).toFixed(1) : '--'}</span>{' '}
        <span className="text-[11px] font-normal text-slate-400">{unit}</span>
      </p>
    </div>
  );
}

export default function TrendCharts({ airQuality, standard }) {
  const [metricKey, setMetricKey] = useState('us_aqi');
  const [range, setRange] = useState('next48');

  const activeMetric = METRICS.find((m) => m.key === metricKey) || METRICS[0];
  const standardConfig = REFERENCE_STANDARDS[standard];

  // Determine the dashed limit line (EPA 100 for US AQI, or WHO/CPCB limit for pollutants)
  const limitInfo = useMemo(() => {
    if (metricKey === 'us_aqi') {
      return { value: 100, label: 'EPA Moderate Limit (100)' };
    }
    const spec = standardConfig?.limits?.[metricKey];
    if (!spec) return null;
    return { value: spec.limit, label: `${standardConfig.name} Limit (${spec.limit})` };
  }, [metricKey, standardConfig]);

  // Slice hourly Open-Meteo timeline into Past 24h, Next 48h, or 5-Day Forecast
  const { chartData, stats, trend } = useMemo(() => {
    const hourly = airQuality?.hourly;
    if (!hourly?.time?.length) return { chartData: [], stats: null, trend: 'stable' };

    const currentHourPrefix = airQuality?.current?.time?.slice(0, 13);
    let nowIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (nowIdx === -1) nowIdx = 24;

    let start = 0;
    let end = hourly.time.length;
    let step = 1;

    if (range === 'past24') {
      start = Math.max(0, nowIdx - 24);
      end = nowIdx + 1;
    } else if (range === 'next48') {
      start = nowIdx;
      end = Math.min(hourly.time.length, nowIdx + 49);
    } else {
      start = nowIdx;
      end = hourly.time.length;
      step = 3; // 3-hour sampling keeps the 5-day curve smooth & lightweight
    }

    const series = hourly[metricKey] || [];
    const points = [];

    for (let i = start; i < end; i += step) {
      const val = series[i];
      if (val == null) continue;
      const dt = new Date(hourly.time[i]);
      const shortLabel =
        range === 'all5d'
          ? dt.toLocaleDateString('en-US', { weekday: 'short' })
          : dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

      points.push({
        label: shortLabel,
        fullTime: dt.toLocaleString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        value: Number(val),
      });
    }

    if (!points.length) return { chartData: [], stats: null, trend: 'stable' };

    const values = points.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;

    // Compare first half vs second half of the selected window for trend direction
    const mid = Math.max(1, Math.floor(values.length / 2));
    const firstAvg = values.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
    const secondAvg = values.slice(mid).reduce((a, b) => a + b, 0) / Math.max(1, values.length - mid);
    const diffPct = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;

    let dir = 'stable';
    if (diffPct > 8) dir = 'rising';
    else if (diffPct < -8) dir = 'falling';

    return { chartData: points, stats: { min, max, avg }, trend: dir };
  }, [airQuality, metricKey, range]);

  return (
    <div className="space-y-3.5">
      {/* Time Range Switcher */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
        {RANGES.map((r) => (
          <button
            key={r.id}
            onClick={() => setRange(r.id)}
            className={`flex-1 rounded-xl py-1.5 text-xs font-semibold transition ${
              range === r.id ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Pollutant / AQI Selector Chips */}
      <div className="flex flex-wrap gap-1.5">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetricKey(m.key)}
            className={`rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
              metricKey === m.key
                ? 'border-cyan-400/60 bg-cyan-500/20 text-white'
                : 'border-white/10 bg-slate-950/50 text-slate-400 hover:border-white/25 hover:text-slate-200'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Summary Stats Row */}
      {stats && (
        <div className="grid grid-cols-4 gap-2">
          <StatBox label="Min" value={stats.min.toFixed(1)} />
          <StatBox label="Avg" value={stats.avg.toFixed(1)} />
          <StatBox label="Peak" value={stats.max.toFixed(1)} highlight />
          <div className="rounded-xl border border-white/10 bg-slate-950/50 px-2 py-2 text-center">
            <p className="text-[10px] text-slate-400">Trend</p>
            <div className="mt-0.5 flex items-center justify-center gap-1 text-[11px] font-semibold">
              {trend === 'rising' && (
                <>
                  <TrendingUp className="h-3.5 w-3.5 text-red-400" />
                  <span className="text-red-400">Rising</span>
                </>
              )}
              {trend === 'falling' && (
                <>
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Falling</span>
                </>
              )}
              {trend === 'stable' && (
                <>
                  <Minus className="h-3.5 w-3.5 text-slate-300" />
                  <span className="text-slate-300">Stable</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Area Chart */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-200">
            {activeMetric.label} ({activeMetric.unit})
          </span>
          {limitInfo && (
            <span className="text-[10px] font-medium text-red-400">
              --- {limitInfo.label}
            </span>
          )}
        </div>

        <div className="h-[210px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="aqiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={activeMetric.color} stopOpacity={0.45} />
                  <stop offset="95%" stopColor={activeMetric.color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={<CustomTooltip unit={activeMetric.unit} metricLabel={activeMetric.label} />}
              />
              {limitInfo && (
                <ReferenceLine
                  y={limitInfo.value}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  ifOverflow="extendDomain"
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                stroke={activeMetric.color}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#aqiAreaGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Note on Data Window */}
      <p className="text-center text-[11px] text-slate-500">
        Hover over the curve for exact hourly readings &middot; Source: Open-Meteo Atmospheric Models
      </p>
    </div>
  );
}

function StatBox({ label, value, highlight = false }) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/50 px-2 py-2 text-center">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className={`mt-0.5 text-xs font-bold ${highlight ? 'text-amber-300' : 'text-slate-100'}`}>
        {value}
      </p>
    </div>
  );
}