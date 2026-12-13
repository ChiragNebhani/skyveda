import type { PlaceResult } from './geo';
import type { Profile } from './store';

export function toProfile(f: { name: string; gender: Profile['gender']; date: { d: string; m: string; y: string }; time: { h: string; min: string; pm: boolean }; unknown: boolean; place?: PlaceResult }): Profile | string {
  const d = +f.date.d, m = +f.date.m, y = +f.date.y;
  if (!f.name.trim()) return 'Please enter your name';
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= new Date().getFullYear())) return 'Please enter a valid date of birth';
  let h = +f.time.h % 12, mi = +f.time.min || 0;
  if (f.time.pm) h += 12;
  if (!f.unknown && (!(+f.time.h >= 1 && +f.time.h <= 12) || mi > 59)) return 'Please enter a valid birth time (1–12 hours)';
  if (!f.place) return 'Please choose your birth place';
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    name: f.name.trim(), gender: f.gender, date: `${y}-${pad(m)}-${pad(d)}`, time: f.unknown ? '12:00' : `${pad(h)}:${pad(mi)}`,
    timeUnknown: f.unknown, place: { name: f.place.name, lat: f.place.lat, lon: f.place.lon, tz: f.place.tz },
  };
}

