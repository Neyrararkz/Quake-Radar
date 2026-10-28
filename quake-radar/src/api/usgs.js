const BASE = 'https://earthquake.usgs.gov/fdsnws/event/1';

function buildParams(f) {
  return new URLSearchParams({
    format: 'geojson',
    latitude: f.lat,
    longitude: f.lon,
    maxradiuskm: f.radiusKm,
    minmagnitude: f.minMag,
    starttime: f.startTime,
  });
}

export async function countQuakes(f) {
  const res = await fetch(`${BASE}/count?${buildParams(f)}`);
  if (!res.ok) throw new Error(`Ошибка USGS: ${res.status}`);
  const data = await res.json();
  return data.count;
}

export async function getQuakes(f) {
  const params = buildParams(f);
  params.set('orderby', 'time');
  params.set('limit', '2000');
  const res = await fetch(`${BASE}/query?${params}`);
  if (res.status === 204) return []; // пусто, тела нет
  if (!res.ok) throw new Error(`Ошибка USGS: ${res.status}`);
  const data = await res.json();
  return data.features;
}