export function exportAirQualityCsv(pin, envData) {
  const hourly = envData?.airQuality?.hourly;
  if (!hourly?.time?.length) return;

  const headers = [
    'Location',
    'Latitude',
    'Longitude',
    'Timestamp (Local)',
    'US_AQI',
    'PM2.5 (ug/m3)',
    'PM10 (ug/m3)',
    'NO2 (ug/m3)',
    'O3 (ug/m3)',
    'SO2 (ug/m3)',
    'CO (ug/m3)',
  ];

  const safeName = `"${(pin.name || 'Pinned Location').replace(/"/g, '""')}"`;

  const rows = hourly.time.map((time, i) => [
    safeName,
    pin.lat.toFixed(4),
    pin.lon.toFixed(4),
    time,
    hourly.us_aqi?.[i] ?? '',
    hourly.pm2_5?.[i] ?? '',
    hourly.pm10?.[i] ?? '',
    hourly.nitrogen_dioxide?.[i] ?? '',
    hourly.ozone?.[i] ?? '',
    hourly.sulphur_dioxide?.[i] ?? '',
    hourly.carbon_monoxide?.[i] ?? '',
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const fileSlug = (pin.name || 'location')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const dateTag = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `aqi-data-${fileSlug}-${dateTag}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}