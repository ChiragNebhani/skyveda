import { useEffect, useState } from 'react';

import { generateJSON, aiReady } from './ai';
import { SIGNS } from './astro/constants';
import { computePanchang, signName } from './astro/engine';
import { useApp, type HoroscopeEntry } from './store';

const todayKey = () => new Date().toISOString().slice(0, 10);

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

const COLORS = ['Saffron', 'Royal blue', 'Emerald green', 'Ivory white', 'Maroon', 'Lavender', 'Gold', 'Sky blue', 'Peach', 'Teal', 'Silver', 'Crimson'];
const OPEN = [
  'A steady, productive day — small disciplined steps add up faster than you expect.',
  'Your intuition is sharp today; trust the quiet first instinct over the loud second opinion.',
  'Conversations open doors. Say the thing you have been rehearsing, kindly and clearly.',
  'A good day to finish what you started. Clearing one pending task will lift your mood.',
  'Energy is high, so pace yourself. Choose one priority and give it your best hours.',
  'Relationships take centre stage. A small gesture of care goes a long way today.',
];

function fallback(): Record<string, HoroscopeEntry> {
  const r = seeded(Number(todayKey().replace(/-/g, '')));
  const out: Record<string, HoroscopeEntry> = {};
  for (const s of SIGNS) {
    out[s.name] = {
      overview: OPEN[Math.floor(r() * OPEN.length)],
      love: 'Be present and listen more than you speak; warmth returns warmth.',
      career: 'Focus on one important deliverable; visibility follows quality.',
      health: 'Hydrate, stretch and get to bed a little earlier tonight.',
      lucky: { color: COLORS[Math.floor(r() * COLORS.length)], number: 1 + Math.floor(r() * 9), time: `${1 + Math.floor(r() * 11)}:00 – ${2 + Math.floor(r() * 10)}:30` },
      mood: ['Focused', 'Hopeful', 'Calm', 'Bold', 'Reflective', 'Joyful'][Math.floor(r() * 6)],
      score: 62 + Math.floor(r() * 33),
    };
  }
  return out;
}

let inflight: Promise<void> | null = null;

export function useDailyHoroscope() {
  const cache = useApp((s) => s.horoscope);
  const setHoroscope = useApp((s) => s.setHoroscope);
  const [loading, setLoading] = useState(false);
  const fresh = cache?.day === todayKey();

  useEffect(() => {
    if (fresh) return;
    if (!aiReady()) { setHoroscope(todayKey(), fallback()); return; }
    if (inflight) return;
    setLoading(true);
    const pc = computePanchang(new Date(), 28.61, 77.21);
    inflight = generateJSON<Record<string, HoroscopeEntry>>(
      'You are a senior Vedic astrologer writing the daily horoscope for SkyVeda. Warm, specific, practical, never fear-based. Moon-sign (rashi) based.',
      `Write today's horoscope (${new Date().toDateString()}). Today: ${pc.paksha} ${pc.tithi}, Moon in ${pc.nakshatra} in ${signName(pc.moonSign)}, Sun in ${signName(pc.sunSign)} (sidereal).
Return JSON with exactly these 12 keys: ${SIGNS.map((s) => s.name).join(', ')}.
Each value: {"overview": 2 sentences mentioning today's Moon transit relative to that sign, "love": 1 sentence, "career": 1 sentence, "health": 1 sentence, "lucky": {"color": string, "number": 1-9, "time": "h:mm AM – h:mm PM"}, "mood": one word, "score": integer 55-97}.`,
      6000,
      'gemini-3.5-flash-lite', // background job: the lite model writes all 12 signs in about half the time
    )
      .then((data) => { if (data && data.Aries) setHoroscope(todayKey(), data); else setHoroscope(todayKey(), fallback()); })
      .catch(() => setHoroscope(todayKey(), fallback()))
      .finally(() => { inflight = null; setLoading(false); });
  }, [fresh, setHoroscope]);

  return { data: fresh ? cache!.data : undefined, loading: loading || !fresh };
}
