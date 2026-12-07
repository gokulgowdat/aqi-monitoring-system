export const REFERENCE_STANDARDS = {
  who: {
    name: 'WHO 2021',
    subtitle: 'World Health Organization Guidelines',
    limits: {
      pm2_5: { limit: 15, unit: 'µg/m³', period: '24-hr', label: 'PM2.5' },
      pm10: { limit: 45, unit: 'µg/m³', period: '24-hr', label: 'PM10' },
      nitrogen_dioxide: { limit: 25, unit: 'µg/m³', period: '24-hr', label: 'NO₂' },
      ozone: { limit: 100, unit: 'µg/m³', period: '8-hr', label: 'O₃' },
      sulphur_dioxide: { limit: 40, unit: 'µg/m³', period: '24-hr', label: 'SO₂' },
      carbon_monoxide: { limit: 4000, unit: 'µg/m³', period: '24-hr', label: 'CO' },
    },
  },
  cpcb: {
    name: 'India CPCB',
    subtitle: 'National Ambient Air Quality Standards',
    limits: {
      pm2_5: { limit: 60, unit: 'µg/m³', period: '24-hr', label: 'PM2.5' },
      pm10: { limit: 100, unit: 'µg/m³', period: '24-hr', label: 'PM10' },
      nitrogen_dioxide: { limit: 80, unit: 'µg/m³', period: '24-hr', label: 'NO₂' },
      ozone: { limit: 100, unit: 'µg/m³', period: '8-hr', label: 'O₃' },
      sulphur_dioxide: { limit: 80, unit: 'µg/m³', period: '24-hr', label: 'SO₂' },
      carbon_monoxide: { limit: 2000, unit: 'µg/m³', period: '8-hr', label: 'CO' },
    },
  },
};

export function getAqiMeta(aqi) {
  if (aqi == null) {
    return { label: 'Unavailable', color: '#64748b', bg: 'rgba(100,116,139,0.2)', advice: 'No live reading available.' };
  }
  if (aqi <= 50) {
    return {
      label: 'Good',
      color: '#10b981',
      bg: 'rgba(16,185,129,0.18)',
      advice: 'Air quality is clean. Ideal for outdoor exercise and open ventilation.',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      color: '#facc15',
      bg: 'rgba(250,204,21,0.18)',
      advice: 'Acceptable air quality. Unusually sensitive individuals should limit prolonged outdoor exertion.',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Sensitive Groups',
      color: '#fb923c',
      bg: 'rgba(251,146,60,0.18)',
      advice: 'Sensitive groups (asthma, elderly, children) should reduce outdoor activity and wear a mask.',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.2)',
      advice: 'Everyone may experience health effects. Wear an N95 mask outdoors and keep windows closed.',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      color: '#a855f7',
      bg: 'rgba(168,85,247,0.22)',
      advice: 'Health alert: avoid outdoor exertion and run an indoor HEPA air purifier if available.',
    };
  }
  return {
    label: 'Hazardous',
    color: '#be123c',
    bg: 'rgba(190,18,60,0.28)',
    advice: 'Emergency conditions. Stay indoors with sealed ventilation and wear N95/N99 masks if going outside.',
  };
}

export function getDominantPollutant(current, standardKey = 'who') {
  const limits = REFERENCE_STANDARDS[standardKey].limits;
  let dominant = { key: 'pm2_5', label: 'PM2.5', ratio: 0, value: 0 };

  for (const [key, meta] of Object.entries(limits)) {
    const val = current?.[key];
    if (typeof val === 'number') {
      const ratio = val / meta.limit;
      if (ratio > dominant.ratio) {
        dominant = { key, label: meta.label, ratio, value: val, unit: meta.unit };
      }
    }
  }
  return dominant;
}

export function getWeatherInfo(code) {
  if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
  if ([1, 2, 3].includes(code)) return { label: 'Partly Cloudy', icon: '⛅' };
  if ([45, 48].includes(code)) return { label: 'Foggy', icon: '🌫️' };
  if ([51, 53, 55, 61, 63, 65].includes(code)) return { label: 'Rain', icon: '🌧️' };
  if ([71, 73, 75, 77].includes(code)) return { label: 'Snow', icon: '❄️' };
  if ([80, 81, 82].includes(code)) return { label: 'Showers', icon: '🌦️' };
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', icon: '⛈️' };
  return { label: 'Cloudy', icon: '☁️' };
}