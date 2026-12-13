export const SIGNS = [
  { name: 'Aries', hindi: 'Mesha', symbol: '♈', lord: 'Mars', element: 'Fire' },
  { name: 'Taurus', hindi: 'Vrishabha', symbol: '♉', lord: 'Venus', element: 'Earth' },
  { name: 'Gemini', hindi: 'Mithuna', symbol: '♊', lord: 'Mercury', element: 'Air' },
  { name: 'Cancer', hindi: 'Karka', symbol: '♋', lord: 'Moon', element: 'Water' },
  { name: 'Leo', hindi: 'Simha', symbol: '♌', lord: 'Sun', element: 'Fire' },
  { name: 'Virgo', hindi: 'Kanya', symbol: '♍', lord: 'Mercury', element: 'Earth' },
  { name: 'Libra', hindi: 'Tula', symbol: '♎', lord: 'Venus', element: 'Air' },
  { name: 'Scorpio', hindi: 'Vrishchika', symbol: '♏', lord: 'Mars', element: 'Water' },
  { name: 'Sagittarius', hindi: 'Dhanu', symbol: '♐', lord: 'Jupiter', element: 'Fire' },
  { name: 'Capricorn', hindi: 'Makara', symbol: '♑', lord: 'Saturn', element: 'Earth' },
  { name: 'Aquarius', hindi: 'Kumbha', symbol: '♒', lord: 'Saturn', element: 'Air' },
  { name: 'Pisces', hindi: 'Meena', symbol: '♓', lord: 'Jupiter', element: 'Water' },
] as const;

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

export type PlanetKey = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu';

export const PLANETS: { key: PlanetKey; short: string; hindi: string; color: string }[] = [
  { key: 'Sun', short: 'Su', hindi: 'Surya', color: '#E9A23B' },
  { key: 'Moon', short: 'Mo', hindi: 'Chandra', color: '#8E9AAF' },
  { key: 'Mars', short: 'Ma', hindi: 'Mangal', color: '#D1503F' },
  { key: 'Mercury', short: 'Me', hindi: 'Budh', color: '#2F9E6B' },
  { key: 'Jupiter', short: 'Ju', hindi: 'Guru', color: '#D9A21B' },
  { key: 'Venus', short: 'Ve', hindi: 'Shukra', color: '#C25FA0' },
  { key: 'Saturn', short: 'Sa', hindi: 'Shani', color: '#4B5AA8' },
  { key: 'Rahu', short: 'Ra', hindi: 'Rahu', color: '#5E5873' },
  { key: 'Ketu', short: 'Ke', hindi: 'Ketu', color: '#8A6E5A' },
];

// Vimshottari dasha: lord order and years
export const DASHA_ORDER: PlanetKey[] = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
export const DASHA_YEARS: Record<PlanetKey, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

export const TITHIS = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami',
  'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
];

export const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

export const KARANAS_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];

export const VARAS = ['Ravivar', 'Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
