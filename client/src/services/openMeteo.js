const WAQI_TOKEN = import.meta.env.VITE_WAQI_TOKEN || '';
const MAX_STATION_DISTANCE_KM = 10;
const SEARCH_BOX_DEG = 0.3; // ~33 km radius around the clicked pin

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchNearestWaqiStation(lat, lon) {
  if (!WAQI_TOKEN) return null;
  try {
    const south = (lat - SEARCH_BOX_DEG).toFixed(4);
    const west = (lon - SEARCH_BOX_DEG).toFixed(4);
    const north = (lat + SEARCH_BOX_DEG).toFixed(4);
    const east = (lon + SEARCH_BOX_DEG).toFixed(4);

    const res = await fetch(
      `https://api.waqi.info/v2/map/bounds?latlng=${south},${west},${north},${east}&token=${WAQI_TOKEN}`
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json.status !== 'ok' || !Array.isArray(json.data)) return null;

    let nearest = null;

    for (const item of json.data) {
      const aqi = Number(item.aqi);
      if (!Number.isFinite(aqi) || item.lat == null || item.lon == null) continue;

      const distanceKm = getDistanceKm(lat, lon, item.lat, item.lon);
      if (distanceKm <= MAX_STATION_DISTANCE_KM && (!nearest || distanceKm < nearest.distanceKm)) {
        nearest = {
          aqi,
          stationName: item.station?.name || 'Local Monitoring Station',
          distanceKm,
        };
      }
    }

    return nearest;
  } catch {
    return null;
  }
}

export async function fetchLocationEnvironment(lat, lon) {
  const aqUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,uv_index` +
    `&hourly=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide` +
    `&past_days=1&forecast_days=5&timezone=auto`;

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&forecast_days=5&timezone=auto`;

  const [aqRes, weatherRes, groundStation] = await Promise.all([
    fetch(aqUrl),
    fetch(weatherUrl),
    fetchNearestWaqiStation(lat, lon),
  ]);

  if (!aqRes.ok || !weatherRes.ok) {
    throw new Error('Failed to fetch live air quality or weather data');
  }

  const [aq, weather] = await Promise.all([aqRes.json(), weatherRes.json()]);

  return {
    airQuality: aq,
    weather,
    groundStation,
    fetchedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}