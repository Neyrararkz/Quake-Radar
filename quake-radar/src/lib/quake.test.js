import { describe, it, expect } from 'vitest';
import { haversineKm, magClass, normalizeQuake, sortQuakes, formatAlmaty } from './quake';

describe('quake lib', () => {
  it('haversine Алматы-Бишкек ≈ 194 км', () => {
    const d = haversineKm({ lat: 43.25, lon: 76.92 }, { lat: 42.87, lon: 74.59 });
    expect(d).toBeGreaterThan(190);
    expect(d).toBeLessThan(198);
  });
  it('haversine одной точки = 0', () => {
    expect(haversineKm({ lat: 43, lon: 76 }, { lat: 43, lon: 76 })).toBe(0);
  });
  it('magClass 3.99 -> minor', () => expect(magClass(3.99)).toBe('minor'));
  it('magClass 4.0 -> light', () => expect(magClass(4.0)).toBe('light'));
  it('normalizeQuake: порядок координат', () => {
    const q = normalizeQuake({
      id: 'x',
      properties: { mag: 5, place: 'test', time: 0 },
      geometry: { coordinates: [78.65, 41.26, 13] },
    });
    expect(q.lat).toBe(41.26);
    expect(q.lon).toBe(78.65);
    expect(q.depthKm).toBe(13);
  });
  it('formatAlmaty', () => {
    expect(formatAlmaty(1705946940000)).toBe('23.01.2024, 00:09');
  });
  it('sortQuakes по магнитуде, не меняет исходный массив', () => {
    const list = [{ mag: 3 }, { mag: 6 }, { mag: 4 }];
    expect(sortQuakes(list, 'mag').map((q) => q.mag)).toEqual([6, 4, 3]);
    expect(list[0].mag).toBe(3);
  });
});         