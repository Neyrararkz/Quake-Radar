export async function searchCity(name) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=ru`
  );
  if (!res.ok) throw new Error(`Ошибка геокодера: ${res.status}`);
  const data = await res.json();
  return data.results ?? [];
}