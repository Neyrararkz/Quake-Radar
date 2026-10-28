import { useState } from 'react';
import { searchCity } from './api/geocode';
import { countQuakes, getQuakes } from './api/usgs';
import { haversineKm, magClass, normalizeQuake, sortQuakes, formatAlmaty } from './lib/quake';
import './App.css';

const MAX_EVENTS = 2000;

export default function App() {
  const [query, setQuery] = useState('Алматы');
  const [radiusKm, setRadiusKm] = useState(300);
  const [minMag, setMinMag] = useState(4);
  const [startTime, setStartTime] = useState('2024-01-01');
  const [sortKey, setSortKey] = useState('time');

  const [status, setStatus] = useState('idle'); // idle | loading | error | empty | toomany | success
  const [error, setError] = useState('');
  const [city, setCity] = useState(null);
  const [total, setTotal] = useState(0);
  const [quakes, setQuakes] = useState([]);

  async function handleSearch(e) {
    e.preventDefault();
    setStatus('loading');
    try {
      const cities = await searchCity(query.trim());
      if (cities.length === 0) throw new Error('Город не найден');
      const c = cities[0];
      setCity(c);

      const filters = { lat: c.latitude, lon: c.longitude, radiusKm, minMag, startTime };
      const count = await countQuakes(filters);
      setTotal(count);
      if (count > MAX_EVENTS) { setStatus('toomany'); return; }
      if (count === 0) { setStatus('empty'); return; }

      const features = await getQuakes(filters);
      const center = { lat: c.latitude, lon: c.longitude };
      const list = features.map(normalizeQuake).map((q) => ({
        ...q,
        distanceKm: Math.round(haversineKm(center, q)),
      }));
      setQuakes(list);
      setStatus(list.length ? 'success' : 'empty');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  const sorted = sortQuakes(quakes, sortKey, sortKey === 'distanceKm' ? 'asc' : 'desc');

  return (
    <main className="app">
      <h1>Трясёт?</h1>
      <form onSubmit={handleSearch} className="filters">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Город" />
        <label>Радиус, км
          <input type="number" min="10" max="2000" value={radiusKm}
            onChange={(e) => setRadiusKm(e.target.value)} />
        </label>
        <label>Мин. магнитуда
          <input type="number" step="0.1" min="0" max="9" value={minMag}
            onChange={(e) => setMinMag(e.target.value)} />
        </label>
        <label>С даты
          <input type="date" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </label>
        <button type="submit">Найти</button>
      </form>

      {status === 'idle' && <p className="hint">Выберите город и параметры.</p>}
      {status === 'loading' && <p className="hint">Загрузка…</p>}
      {status === 'error' && <p className="error">{error}</p>}
      {status === 'empty' && <p className="hint">За период землетрясений не найдено.</p>}
      {status === 'toomany' && (
        <p className="error">Найдено {total} событий, это слишком много. Уменьшите радиус или увеличьте минимальную магнитуду.</p>
      )}

      {status === 'success' && (
        <>
          <div className="toolbar">
            <span>{city.name}: найдено {quakes.length}</span>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
              <option value="time">По дате</option>
              <option value="mag">По магнитуде</option>
              <option value="distanceKm">По расстоянию</option>
            </select>
          </div>
          <ul className="list">
            {sorted.map((q) => (
              <li key={q.id} className={`quake ${magClass(q.mag)}`}>
                <b className="mag">M {q.mag?.toFixed(1)}</b>
                <div>
                  <div>{q.place}</div>
                  <small>
                    {formatAlmaty(q.time)} · глубина {q.depthKm} км · {q.distanceKm} км от города
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}