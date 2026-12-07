const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const res = await fetch(
    `${NOMINATIM_BASE}/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
  );
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  return data.map((item) => ({
    name: item.display_name,
    shortName:
      item.address?.city ||
      item.address?.town ||
      item.address?.village ||
      item.address?.state ||
      item.display_name.split(',')[0],
    country: item.address?.country || '',
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
  }));
}

export async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(
      `${NOMINATIM_BASE}/reverse?format=json&lat=${lat}&lon=${lon}&zoom=12&addressdetails=1`
    );
    if (!res.ok) return formatCoords(lat, lon);
    const data = await res.json();
    const addr = data.address || {};
    const primary =
      addr.suburb ||
      addr.neighbourhood ||
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state;
    const secondary = addr.city && addr.city !== primary ? addr.city : addr.country;
    if (primary && secondary) return `${primary}, ${secondary}`;
    return primary || data.display_name?.split(',').slice(0, 2).join(',') || formatCoords(lat, lon);
  } catch {
    return formatCoords(lat, lon);
  }
}

function formatCoords(lat, lon) {
  return `${lat.toFixed(3)}°, ${lon.toFixed(3)}°`;
}