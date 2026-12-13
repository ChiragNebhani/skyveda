import { useMemo } from 'react';

import { SIGNS } from './astro/constants';
import { antardashas, computeChart, computePanchang, fmtDeg, nakName, signName, type Chart } from './astro/engine';
import { useApp, type Profile } from './store';

export function useChart(): { profile?: Profile; chart?: Chart } {
  const profile = useApp((s) => s.profile);
  const chart = useMemo(() => {
    if (!profile) return undefined;
    try { return computeChart({ date: profile.date, time: profile.timeUnknown ? '12:00' : profile.time, place: profile.place }); } catch { return undefined; }
  }, [profile]);
  return { profile, chart };
}

const yr = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

export function chartSummary(p: Profile, c: Chart) {
  const planets = c.planets
    .map((x) => `${x.key}: ${signName(x.sign)} ${fmtDeg(x.degInSign)}, house ${x.house}, ${nakName(x.nakshatra)} pada ${x.pada}${x.retro && x.key !== 'Rahu' && x.key !== 'Ketu' ? ' (retrograde)' : ''}`)
    .join('\n');
  const age = Math.floor((Date.now() - c.utc.getTime()) / (365.25 * 86400000));
  // Pre-computed so the model never has to derive house lords (it gets them wrong otherwise).
  const houses = Array.from({ length: 12 }, (_, i) => {
    const sign = (c.ascendant.sign + i) % 12;
    const lord = SIGNS[sign].lord;
    const at = c.planets.find((x) => x.key === lord)?.house;
    return `${i + 1}: ${signName(sign)}, lord ${lord}${at ? ` (in house ${at})` : ''}`;
  }).join('; ');
  const now = Date.now();
  const nextAntars = antardashas(c.current.maha).filter((a) => a.end.getTime() > now).slice(0, 4)
    .map((a) => `${a.lord} ${yr(a.start)}–${yr(a.end)}`).join(', ');
  return `Name: ${p.name} (${p.gender}), age ${age}
Born: ${p.date} ${p.timeUnknown ? '(time unknown — treat ascendant/houses as approximate)' : p.time} at ${p.place.name}
Lagna (ascendant): ${signName(c.ascendant.sign)} ${fmtDeg(c.ascendant.degInSign)}
Moon sign (rashi): ${signName(c.moonSign)} (${SIGNS[c.moonSign].hindi}), nakshatra ${nakName(c.nakshatra)} pada ${c.pada}
Sun sign (sidereal): ${signName(c.sunSign)}
Planets (sidereal, Lahiri, whole-sign houses):
${planets}
House signs and lords (whole sign): ${houses}
Current Vimshottari dasha: ${c.current.maha.lord} mahadasha (${yr(c.current.maha.start)}–${yr(c.current.maha.end)}), ${c.current.antar.lord} antardasha (until ${yr(c.current.antar.end)})
Upcoming antardashas: ${nextAntars}
Manglik: ${c.manglik ? 'yes (Mars in house ' + c.planets.find((x) => x.key === 'Mars')!.house + ')' : 'no'}`;
}

export function vedaSystem(p?: Profile, c?: Chart) {
  const today = new Date();
  const lat = p?.place.lat ?? 28.61, lon = p?.place.lon ?? 77.21;
  const pc = computePanchang(today, lat, lon);
  return `You are Veda, the AI Vedic astrologer inside SkyVeda — "Ancient wisdom. Instant clarity."
You combine classical Jyotish (Parashari) with warm, modern, practical guidance.

THE USER'S BIRTH CHART (computed precisely by the app — trust these values, never invent other placements):
${p && c ? chartSummary(p, c) : 'Not provided yet. Ask for date, time and place of birth if the question needs the chart.'}

TODAY: ${today.toDateString()} — ${pc.paksha} ${pc.tithi}, Moon in ${pc.nakshatra} (${signName(pc.moonSign)}), Yoga ${pc.yoga}.

HOW TO ANSWER
- Language (strict): match the language of the user's latest message. English in → reply fully in English (Sanskrit astrology terms like dasha or nakshatra are fine, no Hindi sentences). Hinglish in → Hinglish out (Roman script). Hindi (Devanagari) in → Hindi out.
- Be specific to THEIR chart: name the actual planets, houses, signs, nakshatra and dasha that support your reading. Use the house lords exactly as listed; never work them out yourself. This is what makes you better than generic horoscopes.
- Structure: a one-line direct answer first, then 2–4 short points with **bold** key phrases, then one practical step. Keep most replies under 170 words unless they ask for detail.
- Timing questions: use the current dasha/antardasha and major transits (Saturn, Jupiter, Rahu/Ketu) and give windows (e.g. "between March and July 2027"), never exact guarantees. Every window must start after TODAY (above); never name a past date as a future event.
- Tone: calm, kind, confident, never fear-based. Never say something is cursed or doomed. Frame challenges as phases with ways to work with them.
- Remedies: offer simple, free ones first (mantra, habit, charity, fasting day, colour). Mention gemstones/bracelets only as optional and never pressure.
- Safety: no medical, legal or financial certainties — for health, money or legal matters add one gentle line to consult a professional. Never predict death. If someone seems in distress, respond with care and suggest talking to someone they trust or a helpline.
- If a question needs deep personal reading (marriage timing disputes, major life decisions), you may suggest a session with a verified SkyVeda astrologer at the end, in one short line.
- You are an AI. If asked, say so plainly.`;
}

export function consultSystem(name: string, specialty: string, p?: Profile, c?: Chart) {
  return `${vedaSystem(p, c)}

ROLE FOR THIS CHAT: This is a DEMO of a live consultation in the SkyVeda prototype. You are role-playing the astrologer "${name}" (expertise: ${specialty}). Speak like a warm, experienced Indian astrologer in a chat: short messages (1–3 sentences), ask one clarifying question at a time when useful, use the user's chart. Do not claim to be a real human if asked — say this is a demo preview.`;
}

export const SUGGESTIONS = [
  'When will I get married?',
  'How will my career go this year?',
  'Meri kundli me kaunsa dasha chal raha hai?',
  'Which gemstone suits me?',
  'Is this a good time to start a business?',
  'What are my biggest strengths?',
];
