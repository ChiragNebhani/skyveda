// Ashtakoota (Guna Milan) — 36 points. Uses Moon sign (0..11) and Moon nakshatra (0..26).
// Vashya, Yoni and Gana use simplified tables suitable for a prototype.

type Person = { moonSign: number; nakshatra: number };
export type Koota = { name: string; got: number; max: number; meaning: string };

const VARNA_RANK = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]; // K V S B ... by sign
const VASHYA = ['C', 'C', 'M', 'J', 'V', 'M', 'M', 'K', 'M', 'J', 'M', 'J'];
const VASHYA_IDX: Record<string, number> = { C: 0, M: 1, J: 2, V: 3, K: 4 };
const VASHYA_TABLE = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];
const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat', 'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer', 'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant'];
const YONI_ENEMY: [string, string][] = [['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'], ['Serpent', 'Mongoose'], ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger']];
const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const FRIENDS: Record<string, { f: string[]; e: string[] }> = {
  Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn'] },
  Moon: { f: ['Sun', 'Mercury'], e: [] },
  Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury'] },
  Mercury: { f: ['Sun', 'Venus'], e: ['Moon'] },
  Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] },
  Venus: { f: ['Mercury', 'Saturn'], e: ['Sun', 'Moon'] },
  Saturn: { f: ['Mercury', 'Venus'], e: ['Sun', 'Moon', 'Mars'] },
};
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 Deva 1 Manushya 2 Rakshasa
const GANA_TABLE = [
  [6, 6, 1],
  [5, 6, 0],
  [0, 0, 6],
];
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];

const rel = (a: string, b: string) => (a === b ? 'f' : FRIENDS[a].f.includes(b) ? 'f' : FRIENDS[a].e.includes(b) ? 'e' : 'n');

export function matchKundli(boy: Person, girl: Person) {
  const kootas: Koota[] = [];

  kootas.push({ name: 'Varna', max: 1, got: VARNA_RANK[boy.moonSign] >= VARNA_RANK[girl.moonSign] ? 1 : 0, meaning: 'Work ethic & ego compatibility' });

  kootas.push({ name: 'Vashya', max: 2, got: VASHYA_TABLE[VASHYA_IDX[VASHYA[boy.moonSign]]][VASHYA_IDX[VASHYA[girl.moonSign]]], meaning: 'Mutual attraction & influence' });

  const t1 = (((boy.nakshatra - girl.nakshatra + 27) % 27) + 1) % 9;
  const t2 = (((girl.nakshatra - boy.nakshatra + 27) % 27) + 1) % 9;
  const bad = [3, 5, 7];
  kootas.push({ name: 'Tara', max: 3, got: (bad.includes(t1) ? 0 : 1.5) + (bad.includes(t2) ? 0 : 1.5), meaning: 'Health & well-being together' });

  const yb = YONI[boy.nakshatra], yg = YONI[girl.nakshatra];
  const enemy = YONI_ENEMY.some(([a, b]) => (a === yb && b === yg) || (a === yg && b === yb));
  kootas.push({ name: 'Yoni', max: 4, got: yb === yg ? 4 : enemy ? 0 : 2, meaning: 'Intimacy & physical harmony' });

  const lb = SIGN_LORD[boy.moonSign], lg = SIGN_LORD[girl.moonSign];
  const r = [rel(lb, lg), rel(lg, lb)].sort().join('');
  const gm: Record<string, number> = { ff: 5, fn: 4, nn: 3, ef: 1, en: 0.5, ee: 0 };
  kootas.push({ name: 'Graha Maitri', max: 5, got: lb === lg ? 5 : gm[r] ?? 3, meaning: 'Mental wavelength & friendship' });

  kootas.push({ name: 'Gana', max: 6, got: GANA_TABLE[GANA[boy.nakshatra]][GANA[girl.nakshatra]], meaning: 'Temperament match' });

  const d = ((boy.moonSign - girl.moonSign + 12) % 12) + 1;
  kootas.push({ name: 'Bhakoot', max: 7, got: [2, 12, 5, 9, 6, 8].includes(d) ? 0 : 7, meaning: 'Family welfare & finances' });

  kootas.push({ name: 'Nadi', max: 8, got: NADI[boy.nakshatra] === NADI[girl.nakshatra] ? 0 : 8, meaning: 'Health & progeny' });

  const total = kootas.reduce((s, k) => s + k.got, 0);
  const verdict =
    total >= 32 ? 'Excellent match' : total >= 25 ? 'Very good match' : total >= 18 ? 'Average — workable with understanding' : 'Below recommended';
  return { kootas, total, verdict, nadiDosha: NADI[boy.nakshatra] === NADI[girl.nakshatra], bhakootDosha: [2, 12, 5, 9, 6, 8].includes(d) };
}
