export function haversineKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function magClass(m) {
  if (m < 3) return 'micro';
  if (m < 4) return 'minor';
  if (m < 5) return 'light';
  if (m < 6) return 'moderate';
  if (m < 7) return 'strong';
  return 'major';
}

export function normalizeQuake(feature) {
  const [lon, lat, depth] = feature.geometry.coordinates; // долгота первой!
  const { mag, place, time } = feature.properties;
  return { id: feature.id, mag, place, time, lat, lon, depthKm: depth };
}

export function sortQuakes(list, key, dir = 'desc') {
  const k = dir === 'asc' ? 1 : -1;
  return [...list].sort((x, y) => (x[key] - y[key]) * k);
}

export function formatAlmaty(ms) {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Asia/Almaty',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(ms);
}