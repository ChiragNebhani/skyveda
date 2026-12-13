import * as A from 'astronomy-engine';

import {
  DASHA_ORDER, DASHA_YEARS, KARANAS_MOVABLE, NAKSHATRAS, PLANETS, SIGNS, TITHIS, VARAS, WEEKDAYS, YOGAS,
  type PlanetKey,
} from './constants';

export type Place = { name: string; lat: number; lon: number; tz: string };
export type BirthInput = { date: string; time: string; place: Place }; // date YYYY-MM-DD, time HH:mm (local)

export type PlanetPos = {
  key: PlanetKey;
  lon: number; // sidereal longitude 0..360
  sign: number; // 0..11
  degInSign: number;
  house: number; // 1..12 (whole sign)
  nakshatra: number;
  pada: number;
  retro: boolean;
};

export type DashaPeriod = { lord: PlanetKey; start: Date; end: Date };

export type Chart = {
  utc: Date;
  ascendant: { lon: number; sign: number; degInSign: number; nakshatra: number };
  planets: PlanetPos[];
  moonSign: number;
  sunSign: number;
  nakshatra: number;
  pada: number;
  mahadashas: DashaPeriod[];
  current: { maha: DashaPeriod; antar: DashaPeriod };
  manglik: boolean;
};

const norm = (x: number) => ((x % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const NAK = 360 / 27;

/** Lahiri ayanamsa (approx, arcminute-level for 1900–2100). */
export function ayanamsa(date: Date) {
  const years = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400000);
  return 23.85306 + (50.2788 / 3600) * years;
}

/** Minutes east of UTC for a timezone on a given date. */
export function tzOffsetMinutes(tz: string, at: Date): number {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const p: Record<string, number> = {};
    for (const part of dtf.formatToParts(at)) if (part.type !== 'literal') p[part.type] = Number(part.value);
    const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
    const diff = Math.round((asUTC - at.getTime()) / 60000);
    if (Number.isFinite(diff)) return diff;
  } catch {}
  const fallback: Record<string, number> = { 'Asia/Kolkata': 330, 'Asia/Calcutta': 330, 'Asia/Dubai': 240, 'Asia/Kathmandu': 345 };
  return fallback[tz] ?? 330;
}

export function birthToUTC(b: BirthInput): Date {
  const [y, m, d] = b.date.split('-').map(Number);
  const [hh, mm] = b.time.split(':').map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  const off = tzOffsetMinutes(b.place.tz, guess);
  return new Date(guess.getTime() - off * 60000);
}

function tropicalLon(key: PlanetKey, date: Date): number {
  if (key === 'Sun') return A.SunPosition(date).elon;
  if (key === 'Moon') return A.EclipticGeoMoon(date).lon;
  if (key === 'Rahu' || key === 'Ketu') {
    const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
    const node = norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
    return key === 'Rahu' ? node : norm(node + 180);
  }
  const body = A.Body[key as 'Mars'];
  return A.Ecliptic(A.GeoVector(body, date, true)).elon;
}

export function siderealLon(key: PlanetKey, date: Date) {
  return norm(tropicalLon(key, date) - ayanamsa(date));
}

export function ascendantLon(date: Date, lat: number, lon: number) {
  const gast = A.SiderealTime(date); // hours
  const ramc = rad(norm((gast + lon / 15) * 15));
  const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
  const eps = rad(23.4392911 - 0.0130042 * T);
  const phi = rad(lat);
  const asc = deg(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))));
  return norm(norm(asc) - ayanamsa(date));
}

const addYears = (d: Date, years: number) => new Date(d.getTime() + years * 365.2425 * 86400000);

function buildDashas(moonLon: number, birth: Date) {
  const nak = Math.floor(moonLon / NAK);
  const frac = (moonLon % NAK) / NAK;
  const startIdx = nak % 9;
  const maha: DashaPeriod[] = [];
  let cursor = addYears(birth, -DASHA_YEARS[DASHA_ORDER[startIdx]] * frac);
  for (let i = 0; i < 10; i++) {
    const lord = DASHA_ORDER[(startIdx + i) % 9];
    const end = addYears(cursor, DASHA_YEARS[lord]);
    maha.push({ lord, start: cursor, end });
    cursor = end;
  }
  return maha;
}

export function antardashas(m: DashaPeriod): DashaPeriod[] {
  const total = DASHA_YEARS[m.lord];
  const start = DASHA_ORDER.indexOf(m.lord);
  const out: DashaPeriod[] = [];
  let cursor = m.start;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(start + i) % 9];
    const end = addYears(cursor, (total * DASHA_YEARS[lord]) / 120);
    out.push({ lord, start: cursor, end });
    cursor = end;
  }
  return out;
}

export function computeChart(b: BirthInput): Chart {
  const utc = birthToUTC(b);
  const ascLon = ascendantLon(utc, b.place.lat, b.place.lon);
  const ascSign = Math.floor(ascLon / 30);
  const planets: PlanetPos[] = PLANETS.map(({ key }) => {
    const lon = siderealLon(key, utc);
    const later = siderealLon(key, new Date(utc.getTime() + 86400000));
    const sign = Math.floor(lon / 30);
    const nak = Math.floor(lon / NAK);
    return {
      key, lon, sign,
      degInSign: lon % 30,
      house: ((sign - ascSign + 12) % 12) + 1,
      nakshatra: nak,
      pada: Math.floor((lon % NAK) / (NAK / 4)) + 1,
      retro: key === 'Rahu' || key === 'Ketu' ? true : key === 'Sun' || key === 'Moon' ? false : norm(later - lon + 180) - 180 < 0,
    };
  });
  const moon = planets.find((p) => p.key === 'Moon')!;
  const sun = planets.find((p) => p.key === 'Sun')!;
  const mars = planets.find((p) => p.key === 'Mars')!;
  const mahadashas = buildDashas(moon.lon, utc);
  const now = new Date();
  const maha = mahadashas.find((d) => d.start <= now && d.end > now) ?? mahadashas[0];
  const antar = antardashas(maha).find((d) => d.start <= now && d.end > now) ?? antardashas(maha)[0];
  return {
    utc,
    ascendant: { lon: ascLon, sign: ascSign, degInSign: ascLon % 30, nakshatra: Math.floor(ascLon / NAK) },
    planets,
    moonSign: moon.sign,
    sunSign: sun.sign,
    nakshatra: moon.nakshatra,
    pada: moon.pada,
    mahadashas,
    current: { maha, antar },
    manglik: [1, 4, 7, 8, 12].includes(mars.house),
  };
}

// ---------- Panchang ----------
export type Panchang = {
  date: Date;
  vara: string;
  weekday: string;
  tithi: string;
  paksha: 'Shukla' | 'Krishna';
  tithiNum: number;
  nakshatra: string;
  yoga: string;
  karana: string;
  moonSign: number;
  sunSign: number;
  sunrise?: Date;
  sunset?: Date;
  rahuKaal?: { start: Date; end: Date };
  abhijit?: { start: Date; end: Date };
  moonPhase: number; // 0..1 illumination-ish (0 new, 0.5 full)
};

export function computePanchang(at: Date, lat: number, lon: number): Panchang {
  const sun = siderealLon('Sun', at);
  const moon = siderealLon('Moon', at);
  const diff = norm(moon - sun);
  const tithiIdx = Math.floor(diff / 12); // 0..29
  const paksha = tithiIdx < 15 ? 'Shukla' : 'Krishna';
  const inPaksha = tithiIdx % 15;
  const tithi = inPaksha === 14 ? (paksha === 'Shukla' ? 'Purnima' : 'Amavasya') : TITHIS[inPaksha];
  const k = Math.floor(diff / 6);
  const karana = k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANAS_MOVABLE[(k - 1) % 7];
  const obs = new A.Observer(lat, lon, 0);
  const dayStart = new Date(at);
  dayStart.setHours(0, 0, 0, 0);
  let sunrise: Date | undefined, sunset: Date | undefined, rahuKaal, abhijit;
  try {
    sunrise = A.SearchRiseSet(A.Body.Sun, obs, +1, dayStart, 1)?.date;
    sunset = A.SearchRiseSet(A.Body.Sun, obs, -1, dayStart, 1)?.date;
    if (sunrise && sunset) {
      const part = (sunset.getTime() - sunrise.getTime()) / 8;
      const seg = [8, 2, 7, 5, 6, 4, 3][at.getDay()] - 1;
      rahuKaal = { start: new Date(sunrise.getTime() + seg * part), end: new Date(sunrise.getTime() + (seg + 1) * part) };
      const mid = (sunrise.getTime() + sunset.getTime()) / 2;
      const muhurta = (sunset.getTime() - sunrise.getTime()) / 15;
      abhijit = { start: new Date(mid - muhurta / 2), end: new Date(mid + muhurta / 2) };
    }
  } catch {}
  return {
    date: at,
    vara: VARAS[at.getDay()],
    weekday: WEEKDAYS[at.getDay()],
    tithi, paksha, tithiNum: inPaksha + 1,
    nakshatra: NAKSHATRAS[Math.floor(moon / NAK)],
    yoga: YOGAS[Math.floor(norm(sun + moon) / NAK)],
    karana,
    moonSign: Math.floor(moon / 30),
    sunSign: Math.floor(sun / 30),
    sunrise, sunset, rahuKaal, abhijit,
    moonPhase: diff / 360,
  };
}

export const signName = (i: number) => SIGNS[i].name;
export const nakName = (i: number) => NAKSHATRAS[i];
export const fmtDeg = (d: number) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;
