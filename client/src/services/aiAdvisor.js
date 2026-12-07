import { REFERENCE_STANDARDS } from '../utils/airQuality';

const API_BASE = 'http://localhost:5000';

function buildTrendSummary(airQuality) {
  const hourly = airQuality?.hourly;
  if (!hourly?.time?.length || !hourly?.us_aqi?.length) return {};

  const currentPrefix = airQuality?.current?.time?.slice(0, 13);
  let nowIdx = hourly.time.findIndex((t) => t.startsWith(currentPrefix));
  if (nowIdx === -1) nowIdx = 24;

  const pastSlice = hourly.us_aqi.slice(Math.max(0, nowIdx - 24), nowIdx + 1).filter((v) => v != null);
  const nextSlice = [];
  for (let i = nowIdx; i < Math.min(hourly.time.length, nowIdx + 48); i++) {
    if (hourly.us_aqi[i] != null) {
      nextSlice.push({ time: hourly.time[i], val: hourly.us_aqi[i] });
    }
  }

  const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null);
  const formatTime = (iso) =>
    new Date(iso).toLocaleString('en-US', { weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });

  let peak = null;
  let best = null;
  for (const item of nextSlice) {
    if (!peak || item.val > peak.val) peak = item;
    if (!best || item.val < best.val) best = item;
  }

  return {
    pastAvg: avg(pastSlice),
    nextAvg: avg(nextSlice.map((x) => x.val)),
    peakAqi: peak?.val ?? null,
    peakTime: peak ? formatTime(peak.time) : null,
    bestAqi: best?.val ?? null,
    bestTime: best ? formatTime(best.time) : null,
  };
}

export async function requestAiAnalysis(pin, envData, standardKey = 'who') {
  const currentAq = { ...(envData?.airQuality?.current || {}) };
  const currentWeather = envData?.weather?.current || {};
  const groundStation = envData?.groundStation;
  const standardConfig = REFERENCE_STANDARDS[standardKey];

  // Sync AI input with the live ground sensor reading when available
  if (groundStation) {
    currentAq.us_aqi = groundStation.aqi;
  }

  const breaches = Object.entries(standardConfig.limits)
    .filter(([key, meta]) => typeof currentAq[key] === 'number' && currentAq[key] > meta.limit)
    .map(([key, meta]) => {
      const val = currentAq[key];
      const pct = Math.round((val / meta.limit) * 100);
      return `${meta.label}: ${val.toFixed(1)} ${meta.unit} (${pct}% of ${meta.limit} ${meta.unit} limit)`;
    });

  const locationLabel = groundStation
    ? `${pin.name} (Ground Station: ${groundStation.stationName}, ${groundStation.distanceKm.toFixed(1)} km away)`
    : pin.name;

  const payload = {
    location: locationLabel,
    coords: { lat: pin.lat, lon: pin.lon },
    standard: standardConfig.name,
    currentAq,
    currentWeather,
    breaches,
    trendSummary: buildTrendSummary(envData?.airQuality),
  };

  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Could not reach the AI server.');
  }
  return data;
}