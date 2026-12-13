import type { Place } from './astro/engine';

export type PlaceResult = Place & { region: string };

/** Free geocoding, no key: Open-Meteo. */
export async function searchPlaces(q: string): Promise<PlaceResult[]> {
  if (q.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  const seen = new Set<string>();
  return (json.results ?? []).map((r: any) => ({
    name: r.name,
    region: [r.admin1, r.country].filter(Boolean).join(', '),
    lat: r.latitude,
    lon: r.longitude,
    tz: r.timezone ?? 'Asia/Kolkata',
  })).filter((p: PlaceResult) => { const k = `${p.name}|${p.region}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

export const POPULAR: PlaceResult[] = [
  { name: 'New Delhi', region: 'Delhi, India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' },
  { name: 'Mumbai', region: 'Maharashtra, India', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'Jaipur', region: 'Rajasthan, India', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata' },
  { name: 'Bengaluru', region: 'Karnataka, India', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { name: 'Dubai', region: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
];
