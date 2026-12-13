// Prototype catalogue. Expert profiles are fictional demo data; photos are licensed stock (Pexels) placeholders
// to be replaced with real onboarded experts before public launch.

import { computePanchang } from './astro/engine';

type Img = number; // bundled require() asset id

// ---------------------------------------------------------------- experts
export type Expert = {
  id: string; name: string; photo: Img; gender: 'm' | 'f'; city: string;
  skills: string[]; languages: string[]; exp: number;
  chat: number; call: number; discount?: number; // fraction off list price
  rating: number; reviews: number; orders: number; accuracy: number;
  online: boolean; busyMin?: number; badge?: 'Top Choice' | 'Celebrity' | 'Rising Star' | 'Must Try';
  bio: string;
};

const E = {
  '31578141': require('../../assets/photos/experts/31578141.webp'),
  '6406419': require('../../assets/photos/experts/6406419.webp'),
  '5163867': require('../../assets/photos/experts/5163867.webp'),
  '6722952': require('../../assets/photos/experts/6722952.webp'),
  '31207137': require('../../assets/photos/experts/31207137.webp'),
  '11905784': require('../../assets/photos/experts/11905784.webp'),
  '31317801': require('../../assets/photos/experts/31317801.webp'),
  '20431931': require('../../assets/photos/experts/20431931.webp'),
  '37045884': require('../../assets/photos/experts/37045884.webp'),
  '8770944': require('../../assets/photos/experts/8770944.webp'),
  '13624155': require('../../assets/photos/experts/13624155.webp'),
  '6595899': require('../../assets/photos/experts/6595899.webp'),
  '8489688': require('../../assets/photos/experts/8489688.webp'),
  '899357': require('../../assets/photos/experts/899357.webp'),
  '11091375': require('../../assets/photos/experts/11091375.webp'),
  '29601846': require('../../assets/photos/experts/29601846.webp'),
  '36818405': require('../../assets/photos/experts/36818405.webp'),
  '29820147': require('../../assets/photos/experts/29820147.webp'),
  '40124295': require('../../assets/photos/experts/40124295.webp'),
  '17040892': require('../../assets/photos/experts/17040892.webp'),
  '17152210': require('../../assets/photos/experts/17152210.webp'),
  '41101579': require('../../assets/photos/experts/41101579.webp'),
  '34799137': require('../../assets/photos/experts/34799137.webp'),
  '38451328': require('../../assets/photos/experts/38451328.webp'),
  '34211603': require('../../assets/photos/experts/34211603.webp'),
  '37145167': require('../../assets/photos/experts/37145167.webp'),
};

export const EXPERTS: Expert[] = [
  { id: 'hariom-shastri', name: 'Pt. Hariom Shastri', photo: E['31578141'], gender: 'm', city: 'Varanasi', skills: ['Vedic', 'Muhurat', 'Marriage'], languages: ['Hindi', 'Sanskrit', 'English'], exp: 32, chat: 48, call: 55, discount: 0.3, rating: 4.9, reviews: 18420, orders: 96400, accuracy: 94, online: true, badge: 'Top Choice', bio: 'Third-generation Jyotishi from Kashi. Known for precise dasha-based timing on marriage and career, and for auspicious muhurat selection.' },
  { id: 'meenakshi-iyer', name: 'Dr. Meenakshi Iyer', photo: E['29601846'], gender: 'f', city: 'Chennai', skills: ['Vedic', 'Marriage', 'Health'], languages: ['Tamil', 'English', 'Hindi'], exp: 19, chat: 42, call: 48, rating: 4.9, reviews: 11230, orders: 54800, accuracy: 93, online: true, badge: 'Top Choice', bio: 'PhD in Jyotish Shastra. Calm, detailed readings on marriage timing, family harmony and wellbeing cycles.' },
  { id: 'mahendra-rathore', name: 'Acharya Mahendra Rathore', photo: E['6722952'], gender: 'm', city: 'Jodhpur', skills: ['Lal Kitab', 'Remedies', 'Vastu'], languages: ['Hindi', 'Marwari'], exp: 26, chat: 65, call: 72, rating: 4.8, reviews: 15870, orders: 81200, accuracy: 92, online: true, busyMin: 4, badge: 'Celebrity', bio: 'Lal Kitab master known on TV for simple, low-cost remedies. Never fear, never pressure.' },
  { id: 'gurpreet-bedi', name: 'Gurpreet Singh Bedi', photo: E['5163867'], gender: 'm', city: 'Amritsar', skills: ['KP System', 'Career', 'Finance'], languages: ['Punjabi', 'Hindi', 'English'], exp: 14, chat: 32, call: 38, discount: 0.25, rating: 4.8, reviews: 7340, orders: 31900, accuracy: 91, online: true, bio: 'KP specialist for job changes, business timing and property. Clear yes/no answers with dates.' },
  { id: 'neeta-malhotra', name: 'Dr. Neeta Malhotra', photo: E['40124295'], gender: 'f', city: 'New Delhi', skills: ['Numerology', 'Tarot', 'Career'], languages: ['Hindi', 'English'], exp: 20, chat: 85, call: 95, rating: 4.9, reviews: 9640, orders: 40200, accuracy: 92, online: false, badge: 'Celebrity', bio: 'Numerologist to founders and film professionals. Name, number and timing guidance for big decisions.' },
  { id: 'dinanath-tiwari', name: 'Pt. Dinanath Tiwari', photo: E['6406419'], gender: 'm', city: 'Prayagraj', skills: ['Vedic', 'Kundli Dosha', 'Puja Vidhi'], languages: ['Hindi', 'Bhojpuri'], exp: 28, chat: 38, call: 42, rating: 4.8, reviews: 12010, orders: 63300, accuracy: 91, online: true, bio: 'Expert in Manglik, Kaal Sarp and Pitra dosha analysis with traditional, scripture-based remedies.' },
  { id: 'shruti-tripathi', name: 'Shruti Tripathi', photo: E['41101579'], gender: 'f', city: 'Varanasi', skills: ['Vedic', 'Marriage', 'Muhurat'], languages: ['Hindi', 'English'], exp: 9, chat: 24, call: 28, discount: 0.4, rating: 4.8, reviews: 5120, orders: 19800, accuracy: 90, online: true, badge: 'Rising Star', bio: 'Warm, practical guidance on love, marriage and family. Loved for patient, step-by-step explanations.' },
  { id: 'gopal-joshi', name: 'Pt. Gopal Joshi', photo: E['31207137'], gender: 'm', city: 'Ujjain', skills: ['Prashna', 'Nadi', 'Health'], languages: ['Hindi'], exp: 35, chat: 55, call: 60, rating: 4.9, reviews: 13980, orders: 72600, accuracy: 93, online: false, bio: 'Prashna Kundli veteran from Ujjain. Answers specific questions from the exact moment you ask them.' },
  { id: 'ananya-rao', name: 'Ananya Rao', photo: E['17152210'], gender: 'f', city: 'Hyderabad', skills: ['Vedic', 'Relationships', 'Career'], languages: ['Telugu', 'English', 'Hindi'], exp: 10, chat: 28, call: 32, rating: 4.7, reviews: 4410, orders: 16700, accuracy: 89, online: true, bio: 'Modern, kind and direct. Helps young professionals with relationships, career moves and confidence.' },
  { id: 'anand-giri', name: 'Swami Anand Giri', photo: E['31317801'], gender: 'm', city: 'Rishikesh', skills: ['Rudraksha', 'Remedies', 'Spiritual'], languages: ['Hindi', 'English'], exp: 22, chat: 30, call: 34, rating: 4.8, reviews: 6890, orders: 28400, accuracy: 90, online: true, busyMin: 2, bio: 'Guides seekers on rudraksha, mantra and meditation. Remedies that cost nothing come first.' },
  { id: 'kavita-rajput', name: 'Kavita Rajput', photo: E['36818405'], gender: 'f', city: 'Udaipur', skills: ['Lal Kitab', 'Vastu', 'Family'], languages: ['Hindi', 'Rajasthani'], exp: 12, chat: 26, call: 30, discount: 0.2, rating: 4.7, reviews: 3920, orders: 14200, accuracy: 89, online: true, bio: 'Lal Kitab and Vastu for home peace, family disputes and property matters.' },
  { id: 'kartik-mishra', name: 'Acharya Kartik Mishra', photo: E['20431931'], gender: 'm', city: 'Varanasi', skills: ['Vedic', 'Education', 'Career'], languages: ['Hindi', 'English'], exp: 8, chat: 18, call: 22, discount: 0.3, rating: 4.7, reviews: 2860, orders: 11300, accuracy: 88, online: true, badge: 'Must Try', bio: 'Sampoornanand University graduate. Students and job-seekers trust him for exam and career timing.' },
  { id: 'saroja-amma', name: 'Saroja Amma', photo: E['29820147'], gender: 'f', city: 'Bengaluru', skills: ['Prashna', 'Family', 'Remedies'], languages: ['Kannada', 'Tamil', 'Hindi'], exp: 27, chat: 34, call: 38, rating: 4.9, reviews: 8130, orders: 37900, accuracy: 92, online: false, bio: 'Grandmotherly wisdom with sharp Prashna skills. Specialises in family, children and home matters.' },
  { id: 'harjeet-singh', name: 'Harjeet Singh', photo: E['8770944'], gender: 'm', city: 'Chandigarh', skills: ['Tarot', 'Love', 'Career'], languages: ['Punjabi', 'Hindi', 'English'], exp: 7, chat: 20, call: 24, rating: 4.6, reviews: 2210, orders: 8800, accuracy: 87, online: true, bio: 'Intuitive tarot reader for love, breakups and next steps. Straight talk, no drama.' },
  { id: 'priya-deshmukh', name: 'Priya Deshmukh', photo: E['17040892'], gender: 'f', city: 'Pune', skills: ['Tarot', 'Love', 'Numerology'], languages: ['Marathi', 'Hindi', 'English'], exp: 8, chat: 22, call: 26, discount: 0.35, rating: 4.7, reviews: 3360, orders: 12900, accuracy: 88, online: true, bio: 'Tarot and numerology for relationships and new beginnings. Gentle and reassuring.' },
  { id: 'rudra-dev', name: 'Rudra Dev', photo: E['13624155'], gender: 'm', city: 'Pune', skills: ['KP System', 'Horary', 'Finance'], languages: ['Hindi', 'Marathi', 'English'], exp: 11, chat: 30, call: 35, rating: 4.7, reviews: 2970, orders: 10400, accuracy: 89, online: true, bio: 'KP and horary for precise event timing: offers, transfers, deals and court matters.' },
  { id: 'lakshmi-pillai', name: 'Lakshmi Pillai', photo: E['34799137'], gender: 'f', city: 'Kochi', skills: ['Nadi', 'Career', 'Marriage'], languages: ['Malayalam', 'Tamil', 'English'], exp: 16, chat: 32, call: 36, rating: 4.8, reviews: 5480, orders: 22600, accuracy: 90, online: true, bio: 'Kerala-tradition Nadi and Vedic astrologer. Cheerful, detailed and remedy-light.' },
  { id: 'aarav-sharma', name: 'Aarav Sharma', photo: E['37045884'], gender: 'm', city: 'New Delhi', skills: ['Numerology', 'Name Correction'], languages: ['Hindi', 'English'], exp: 6, chat: 16, call: 20, discount: 0.25, rating: 4.6, reviews: 1840, orders: 6900, accuracy: 86, online: true, bio: 'Name and mobile-number numerology for business, brand and baby names.' },
  { id: 'ritika-sen', name: 'Ritika Sen', photo: E['38451328'], gender: 'f', city: 'Kolkata', skills: ['Tarot', 'Psychic', 'Love'], languages: ['Bengali', 'Hindi', 'English'], exp: 5, chat: 15, call: 18, discount: 0.4, rating: 4.6, reviews: 1460, orders: 5700, accuracy: 86, online: true, badge: 'Rising Star', bio: 'Psychic tarot readings for clarity in love and life decisions.' },
  { id: 'ram-kishore', name: 'Pt. Ram Kishore', photo: E['11905784'], gender: 'm', city: 'Haridwar', skills: ['Palmistry', 'Lal Kitab'], languages: ['Hindi'], exp: 30, chat: 28, call: 32, rating: 4.7, reviews: 6020, orders: 27100, accuracy: 89, online: false, bio: 'Palmistry and Lal Kitab from the ghats of Haridwar. Simple language, honest answers.' },
  { id: 'ishaan-bhardwaj', name: 'Ishaan Bhardwaj', photo: E['8489688'], gender: 'm', city: 'Jaipur', skills: ['Vedic', 'Face Reading', 'Career'], languages: ['Hindi', 'English'], exp: 9, chat: 22, call: 26, rating: 4.6, reviews: 2110, orders: 7600, accuracy: 87, online: true, bio: 'Vedic astrology combined with face reading for career and personality insights.' },
  { id: 'savitri-devi', name: 'Savitri Devi', photo: E['37145167'], gender: 'f', city: 'Varanasi', skills: ['Palmistry', 'Remedies', 'Family'], languages: ['Hindi', 'Bhojpuri'], exp: 24, chat: 26, call: 30, rating: 4.8, reviews: 4790, orders: 20300, accuracy: 90, online: true, busyMin: 6, bio: 'Traditional palmist and remedy guide for family, children and household peace.' },
  { id: 'murugan-swamy', name: 'Murugan Swamy', photo: E['11091375'], gender: 'm', city: 'Madurai', skills: ['Nadi', 'Remedies', 'Career'], languages: ['Tamil', 'English'], exp: 15, chat: 30, call: 34, rating: 4.7, reviews: 3640, orders: 13800, accuracy: 89, online: true, bio: 'Tamil Nadi astrologer with temple-based remedies across Navagraha shrines.' },
  { id: 'sneha-kulkarni', name: 'Sneha Kulkarni', photo: E['34211603'], gender: 'f', city: 'Nagpur', skills: ['Numerology', 'Vastu'], languages: ['Marathi', 'Hindi', 'English'], exp: 7, chat: 18, call: 22, rating: 4.6, reviews: 1720, orders: 6100, accuracy: 87, online: false, bio: 'Numerology and Vastu for homes, shops and new ventures.' },
  { id: 'kunal-mehta', name: 'Kunal Mehta', photo: E['899357'], gender: 'm', city: 'Ahmedabad', skills: ['Numerology', 'Business'], languages: ['Gujarati', 'Hindi', 'English'], exp: 6, chat: 15, call: 18, discount: 0.3, rating: 4.5, reviews: 1290, orders: 4800, accuracy: 85, online: true, bio: 'Business numerology: launch dates, brand names and partnership compatibility.' },
  { id: 'rohan-kapoor', name: 'Rohan Kapoor', photo: E['6595899'], gender: 'm', city: 'Mumbai', skills: ['Tarot', 'Relationships'], languages: ['Hindi', 'English'], exp: 5, chat: 14, call: 17, rating: 4.5, reviews: 980, orders: 3900, accuracy: 85, online: true, bio: 'Tarot for relationships and self-growth. Relaxed, friendly sessions.' },
];

export const EXPERT_FILTERS = ['All', 'Love', 'Marriage', 'Career', 'Vedic', 'Tarot', 'Numerology', 'KP System', 'Lal Kitab', 'Vastu', 'Nadi', 'Palmistry'] as const;

export function rate(e: Expert, mode: 'chat' | 'call') {
  const was = mode === 'chat' ? e.chat : e.call;
  const now = e.discount ? Math.round(was * (1 - e.discount)) : was;
  return { now, was: e.discount ? was : undefined };
}

export const expertById = (id?: string) => EXPERTS.find((e) => e.id === id);

// ---------------------------------------------------------------- products
export type CatId = 'rudraksha' | 'bracelet' | 'gemstone' | 'crystal' | 'mala' | 'idol' | 'samagri' | 'report';
export type Product = {
  id: string; name: string; cat: CatId; img: Img; price: number; mrp: number; rating: number; reviews: number;
  benefit: string; details: string; planet?: string; tag?: string; digital?: boolean; howTo?: string;
};

const P = (k: string): Img => PIMG[k];
const PIMG: Record<string, Img> = {
  'rud-5m-mala': require('../../assets/photos/products/rud-5m-mala.webp'),
  'rud-siddh-mala': require('../../assets/photos/products/rud-siddh-mala.webp'),
  'rud-bead': require('../../assets/photos/products/rud-bead.webp'),
  'rud-tassel': require('../../assets/photos/products/rud-tassel.webp'),
  'rud-howlite': require('../../assets/photos/products/rud-howlite.webp'),
  'rud-kavach': require('../../assets/photos/products/rud-kavach.webp'),
  'amethyst-br': require('../../assets/photos/products/amethyst-br.webp'),
  'hematite-br': require('../../assets/photos/products/hematite-br.webp'),
  'lava-br': require('../../assets/photos/products/lava-br.webp'),
  karungali: require('../../assets/photos/products/karungali.webp'),
  'evileye-br': require('../../assets/photos/products/evileye-br.webp'),
  'evileye-hang': require('../../assets/photos/products/evileye-hang.webp'),
  sphatik: require('../../assets/photos/products/sphatik.webp'),
  'chandan-mala': require('../../assets/photos/products/chandan-mala.webp'),
  'tulsi-mala': require('../../assets/photos/products/tulsi-mala.webp'),
  'chakra-set': require('../../assets/photos/products/chakra-set.webp'),
  'tigereye-pend': require('../../assets/photos/products/tigereye-pend.webp'),
  'tigereye-sphere': require('../../assets/photos/products/tigereye-sphere.webp'),
  neelam: require('../../assets/photos/products/neelam.webp'),
  manik: require('../../assets/photos/products/manik.webp'),
  panna: require('../../assets/photos/products/panna.webp'),
  moti: require('../../assets/photos/products/moti.webp'),
  moonga: require('../../assets/photos/products/moonga.webp'),
  navratna: require('../../assets/photos/products/navratna.webp'),
  lapis: require('../../assets/photos/products/lapis.webp'),
  pyrite: require('../../assets/photos/products/pyrite.webp'),
  'amethyst-cluster': require('../../assets/photos/products/amethyst-cluster.webp'),
  rosequartz: require('../../assets/photos/products/rosequartz.webp'),
  'citrine-point': require('../../assets/photos/products/citrine-point.webp'),
  'citrine-tumble': require('../../assets/photos/products/citrine-tumble.webp'),
  tourmaline: require('../../assets/photos/products/tourmaline.webp'),
  'quartz-points': require('../../assets/photos/products/quartz-points.webp'),
  selenite: require('../../assets/photos/products/selenite.webp'),
  'quartz-cluster': require('../../assets/photos/products/quartz-cluster.webp'),
  ganesha: require('../../assets/photos/products/ganesha.webp'),
  lakshmi: require('../../assets/photos/products/lakshmi.webp'),
  krishna: require('../../assets/photos/products/krishna.webp'),
  hanuman: require('../../assets/photos/products/hanuman.webp'),
  shivling: require('../../assets/photos/products/shivling.webp'),
  'thali-brass': require('../../assets/photos/products/thali-brass.webp'),
  'thali-swastik': require('../../assets/photos/products/thali-swastik.webp'),
  'thali-aarti': require('../../assets/photos/products/thali-aarti.webp'),
  'diya-brass': require('../../assets/photos/products/diya-brass.webp'),
  samai: require('../../assets/photos/products/samai.webp'),
  agarbatti: require('../../assets/photos/products/agarbatti.webp'),
  dhoop: require('../../assets/photos/products/dhoop.webp'),
  kumkum: require('../../assets/photos/products/kumkum.webp'),
  shankh: require('../../assets/photos/products/shankh.webp'),
  bell: require('../../assets/photos/products/bell.webp'),
  kalash: require('../../assets/photos/products/kalash.webp'),
  'samagri-kit': require('../../assets/photos/products/samagri-kit.webp'),
  'report-kundli': require('../../assets/photos/products/report-kundli.webp'),
  'report-career': require('../../assets/photos/products/report-career.webp'),
  'report-marriage': require('../../assets/photos/products/report-marriage.webp'),
  'report-2027': require('../../assets/photos/products/report-2027.webp'),
};

const pr = (id: string, cat: CatId, name: string, price: number, mrp: number, rating: number, reviews: number, benefit: string, details: string, extra: Partial<Product> = {}): Product =>
  ({ id, cat, name, img: P(id), price, mrp, rating, reviews, benefit, details, ...extra });

export const PRODUCTS: Product[] = [
  // Rudraksha
  pr('rud-5m-mala', 'rudraksha', '5 Mukhi Rudraksha Mala (108+1)', 1299, 2499, 4.9, 6120, 'Calm mind, focus and Jupiter’s blessings', 'Hand-knotted 108+1 beads of genuine Nepal-origin 5 mukhi rudraksha, 7–8 mm, on durable cotton thread with a red tassel. Ideal for japa and daily wear.', { planet: 'Jupiter', tag: 'Bestseller', howTo: 'Wear or chant on a Monday morning after a bath. Chant “Om Namah Shivaya” 108 times.' }),
  pr('rud-siddh-mala', 'rudraksha', 'Siddh Rudraksha Japa Mala', 1799, 3299, 4.9, 3410, 'Energised at Kashi for daily japa', 'Energised with Rudrabhishek at Varanasi before dispatch. Natural, unpolished beads with a lab authenticity card.', { planet: 'Jupiter', tag: 'Temple energised' }),
  pr('rud-bead', 'rudraksha', 'Nepal 5 Mukhi Rudraksha Bead · Certified', 699, 1299, 4.8, 4870, 'Single collector-grade bead with lab certificate', 'Large 22–24 mm bead from Nepal with deep natural lines. X-ray lab certified. Wear as a pendant on silk thread or silver cap.', { planet: 'Jupiter', tag: 'Lab certified' }),
  pr('rud-tassel', 'rudraksha', 'Rudraksha Kantha Mala with Tassel', 899, 1599, 4.7, 2240, 'Everyday protective mala', '54+1 bead neck mala with a silk tassel. Lightweight for daily wear.', { planet: 'Jupiter' }),
  pr('rud-howlite', 'rudraksha', 'Rudraksha & Howlite Meditation Mala', 1099, 1899, 4.7, 1380, 'Stillness and stress relief', 'Rudraksha balanced with white howlite and lapis accents for meditation practice.', { planet: 'Moon' }),
  pr('rud-kavach', 'rudraksha', 'Rudraksha Kavach Combo (Loose Beads)', 1499, 2799, 4.8, 1960, 'Protection combo for the whole family', 'Pack of 5 selected 5 mukhi beads with red thread for family members. Ready to wear.', { planet: 'Jupiter', tag: 'Family pack' }),
  // Bracelets
  pr('amethyst-br', 'bracelet', 'Amethyst Calm Bracelet', 899, 1599, 4.8, 5410, 'Peace of mind, deeper sleep, Saturn balance', 'Grade-A natural amethyst 8 mm beads with a statement faceted centrepiece. Stretchable fit for most wrists.', { planet: 'Saturn', tag: 'Bestseller', howTo: 'Wear on the left wrist on a Saturday. Cleanse monthly under moonlight.' }),
  pr('hematite-br', 'bracelet', 'Hematite Grounding Band', 649, 1199, 4.6, 2180, 'Grounding, focus and steady energy', 'Polished metallic hematite beads. Popular with students and professionals under pressure.', { planet: 'Mars' }),
  pr('lava-br', 'bracelet', 'Lava Stone & Citrine Bracelet', 749, 1299, 4.7, 1890, 'Courage with optimism', 'Volcanic lava beads with a citrine accent bead. Add a drop of essential oil for an aroma bracelet.', { planet: 'Mars' }),
  pr('karungali', 'bracelet', 'Karungali (Ebony) Malai', 699, 1300, 4.8, 7920, 'Removes obstacles, Mars & Saturn strength', 'Authentic karungali (black ebony) wood beads, temple-energised. A South Indian favourite for protection.', { planet: 'Mars', tag: 'Trending' }),
  pr('evileye-br', 'bracelet', 'Evil Eye Protection Bracelet', 549, 999, 4.7, 6340, 'Shields from nazar and negativity', 'Delicate adjustable chain with blue evil-eye charms. Everyday protection that goes with any outfit.', { planet: 'Rahu', tag: 'Gift pick' }),
  pr('tigereye-pend', 'bracelet', 'Tiger Eye Confidence Pendant', 799, 1399, 4.7, 1520, 'Courage, focus and career growth', 'Natural tiger eye cabochon wrapped in silver-tone wire with chain.', { planet: 'Sun' }),
  pr('chakra-set', 'bracelet', '7 Chakra Stone Set', 999, 1799, 4.6, 2760, 'Balance across all seven chakras', 'Seven engraved chakra stones: red jasper to amethyst. Use for meditation or carry in a pouch.'),
  // Malas
  pr('sphatik', 'mala', 'Sphatik (Clear Quartz) Mala', 1199, 2199, 4.8, 3120, 'Clarity, calm and Venus harmony', 'Faceted natural sphatik beads, 108+1. Traditionally used for Lakshmi and Shukra mantra japa.', { planet: 'Venus' }),
  pr('chandan-mala', 'mala', 'Chandan (Sandalwood) Japa Mala', 799, 1499, 4.8, 2890, 'Fragrant, cooling, devotional', 'Mysore-style sandalwood beads with natural aroma. Gets better with daily japa.', { planet: 'Moon' }),
  pr('tulsi-mala', 'mala', 'Tulsi Kanthi & Japa Mala', 499, 899, 4.8, 4510, 'Devotion and purity', 'Vrindavan tulsi wood beads, hand-turned. Worn by devotees of Shri Krishna and Vishnu.', { planet: 'Mercury' }),
  // Gemstones
  pr('neelam', 'gemstone', 'Neelam (Blue Sapphire) 5.25 Ratti', 18999, 26999, 4.9, 640, 'Saturn’s most powerful stone', 'Natural, unheated Ceylon blue sapphire with gemological lab certificate. Consult an expert before wearing.', { planet: 'Saturn', tag: 'Certified', howTo: 'Wear in silver or panchdhatu on the middle finger on a Saturday evening, after a 3-day trial.' }),
  pr('manik', 'gemstone', 'Manik (Ruby) 4.25 Ratti', 12499, 17999, 4.8, 520, 'Sun strength: leadership, vitality', 'Natural ruby, eye-clean, lab certified. Best for Leo and Aries ascendants.', { planet: 'Sun', tag: 'Certified' }),
  pr('panna', 'gemstone', 'Panna (Emerald) 5.5 Ratti', 9999, 14999, 4.8, 730, 'Mercury: intellect, speech, business', 'Natural Zambian emerald with lab certificate. Popular with students, traders and speakers.', { planet: 'Mercury', tag: 'Certified' }),
  pr('moti', 'gemstone', 'Moti (Natural Pearl) Mala', 2999, 4999, 4.7, 980, 'Moon: emotional balance, calm', 'Freshwater pearl strand. Soothes a restless mind; traditionally worn on Mondays.', { planet: 'Moon' }),
  pr('moonga', 'gemstone', 'Moonga (Red Coral) 6.25 Ratti', 4499, 6999, 4.7, 860, 'Mars: courage, energy, Manglik relief', 'Natural Italian red coral, lab certified. Worn on the ring finger on a Tuesday.', { planet: 'Mars', tag: 'Certified' }),
  pr('navratna', 'gemstone', 'Navratna Collection (9 Gems)', 6999, 10999, 4.7, 410, 'Harmony of all nine planets', 'Nine natural gemstones for the Navagraha, for a ring or pendant. Comes with a gem guide.'),
  pr('lapis', 'gemstone', 'Lapis Lazuli Tumbled Stones', 599, 999, 4.6, 1120, 'Wisdom and Saturn calm', 'Deep blue lapis with golden pyrite flecks. Keep on your study or work desk.', { planet: 'Saturn' }),
  // Crystals & Vastu
  pr('pyrite', 'crystal', 'Pyrite Dhan Yog Stone', 1199, 1999, 4.8, 5280, 'Attracts abundance and money flow', 'Natural raw pyrite cluster, 150–200 g. Place in the north or south-east corner of your home or shop.', { planet: 'Jupiter', tag: 'Bestseller' }),
  pr('amethyst-cluster', 'crystal', 'Amethyst Cluster · Vastu Large', 1899, 2999, 4.8, 1630, 'Peaceful home, better sleep', 'Uruguay amethyst cluster for living room or bedroom. Each piece is unique.', { planet: 'Saturn' }),
  pr('rosequartz', 'crystal', 'Rose Quartz Love Stones', 499, 899, 4.7, 3320, 'Self-love and harmony in relationships', 'Polished rose quartz pebbles. Keep a pair in the south-west corner for relationship Vastu.', { planet: 'Venus' }),
  pr('citrine-point', 'crystal', 'Citrine Success Tower', 1299, 2199, 4.7, 940, 'Optimism and business success', 'Natural citrine point for your desk or cash counter.', { planet: 'Mercury' }),
  pr('citrine-tumble', 'crystal', 'Citrine Tumbled Stones', 549, 999, 4.6, 1280, 'Money luck in your wallet', 'Pocket-size citrine tumbles. Keep one in your wallet or locker.', { planet: 'Jupiter' }),
  pr('tourmaline', 'crystal', 'Black Tourmaline Raw Shield', 699, 1199, 4.7, 1740, 'Protection from negativity, Rahu calm', 'Raw black tourmaline rods. Place near the entrance or your workstation.', { planet: 'Rahu' }),
  pr('quartz-points', 'crystal', 'Clear Quartz Master Points (Set of 3)', 899, 1499, 4.7, 1060, 'Amplifies intentions and clarity', 'Natural clear quartz generator points for meditation and space clearing.'),
  pr('selenite', 'crystal', 'Selenite Moon Charging Plate', 799, 1299, 4.8, 2010, 'Cleanses and recharges your crystals', 'Crescent selenite plate. Rest bracelets and stones on it overnight to recharge.', { tag: 'New' }),
  pr('quartz-cluster', 'crystal', 'Himalayan Quartz Cluster', 1499, 2499, 4.7, 690, 'Positive energy for your home', 'Natural Himalayan quartz cluster with rainbow inclusions.'),
  pr('tigereye-sphere', 'crystal', 'Tiger Eye Sphere', 1099, 1799, 4.6, 520, 'Confidence and protection', 'Polished tiger eye sphere with stand, 50 mm.', { planet: 'Sun' }),
  pr('evileye-hang', 'crystal', 'Evil Eye Door Hanging', 449, 799, 4.6, 2410, 'Nazar protection for the home', 'Glass evil-eye hanging for the main door or car.', { planet: 'Rahu' }),
  // Idols
  pr('ganesha', 'idol', 'Brass Vighnaharta Ganesha Idol', 2499, 3999, 4.9, 2140, 'Remove obstacles from new beginnings', 'Solid brass, hand-finished antique tone, 6 inch. Place facing east or north at the entrance or puja room.', { tag: 'Bestseller' }),
  pr('lakshmi', 'idol', 'Brass Lakshmi Idol · Kamalasana', 2799, 4499, 4.8, 1310, 'Wealth and prosperity at home', 'Solid brass Goddess Lakshmi seated on lotus, 6 inch.'),
  pr('krishna', 'idol', 'Brass Murlidhar Krishna Idol', 3299, 4999, 4.9, 980, 'Love, joy and devotion', 'Detailed brass Krishna playing flute, 8 inch, gold finish.'),
  pr('hanuman', 'idol', 'Hanuman Idol · Silver Finish', 1999, 3299, 4.7, 760, 'Strength and protection', 'Standing Hanuman with gada, silver-oxide finish, 7 inch.', { planet: 'Mars' }),
  pr('shivling', 'idol', 'Narmadeshwar Shivling with Brass Yoni', 1899, 2999, 4.9, 1540, 'Shiva’s blessings at home', 'Natural Narmadeshwar baan from the Narmada river with a brass jalahari base. 3 inch.', { tag: 'Natural' }),
  // Puja samagri
  pr('thali-brass', 'samagri', 'Decorated Puja Thali Set', 899, 1499, 4.8, 3920, 'Everything for daily aarti', 'Hand-decorated thali with diya, kumkum box, bell and agarbatti stand.', { tag: 'Festive' }),
  pr('thali-swastik', 'samagri', 'Swastik Rangoli Puja Thali', 699, 1199, 4.7, 2150, 'Auspicious thali for festivals', 'Red velvet base with swastik embroidery, comes with roli and rice bowls.'),
  pr('thali-aarti', 'samagri', 'Silver-finish Aarti Thali with Diya', 1299, 1999, 4.8, 1270, 'Gift-ready aarti set', 'German-silver finish thali with diya, ghanti and kumkum holder.'),
  pr('diya-brass', 'samagri', 'Brass Akhand Diya', 599, 999, 4.8, 4680, 'Long-burning lamp for daily puja', 'Heavy brass diya with deep bowl for akhand jyoti. Easy to clean.', { tag: 'Bestseller' }),
  pr('samai', 'samagri', 'Brass Samai Deep Stand', 1599, 2499, 4.8, 860, 'Traditional standing lamp', 'Five-wick brass samai with peacock top, 12 inch.'),
  pr('agarbatti', 'samagri', 'Temple Agarbatti Combo (6 fragrances)', 349, 599, 4.7, 8120, 'Fragrant, low-smoke incense', 'Sandal, rose, mogra, guggal, lavender and kesar. 6 × 100 g.', { tag: 'Value pack' }),
  pr('dhoop', 'samagri', 'Gugal Dhoop Cones (100 pcs)', 249, 399, 4.7, 5240, 'Purifies the home atmosphere', 'Natural guggal and loban dhoop cones. Ideal for evening aarti.'),
  pr('kumkum', 'samagri', 'Pure Kumkum & Haldi Set', 199, 349, 4.6, 3380, 'For tilak and puja', 'Chemical-free kumkum and turmeric, 100 g each.'),
  pr('shankh', 'samagri', 'Dakshinavarti Shankh (Natural)', 1499, 2499, 4.8, 940, 'Lakshmi’s favourite, for wealth', 'Natural right-turning conch, 5–6 inch, with stand and cloth.', { tag: 'Rare' }),
  pr('bell', 'samagri', 'Brass Temple Bell (Ghanti)', 699, 1199, 4.7, 1180, 'Clears negativity with its sound', 'Heavy brass hanging bell with chain for home temple.'),
  pr('kalash', 'samagri', 'Copper Kalash Lota', 649, 999, 4.8, 2260, 'For jal arpan and kalash sthapana', 'Pure copper lota, 500 ml, with engraved rim.'),
  pr('samagri-kit', 'samagri', 'Complete Puja Samagri Kit (36 items)', 999, 1699, 4.8, 3010, 'Everything for a home puja', 'Kalash, mauli, roli, chawal, supari, camphor, ghee batti, havan samagri and more. Includes a puja vidhi booklet.', { tag: 'Most complete' }),
  // Reports
  pr('report-kundli', 'report', 'Janam Kundli Report (PDF)', 299, 999, 4.8, 12400, 'Your complete birth chart in 60+ pages', 'Chart, planets, yogas, doshas, dasha predictions for 10 years and remedies. Delivered to your email in minutes.', { digital: true, tag: 'Instant' }),
  pr('report-career', 'report', 'Career & Finance Report', 499, 1499, 4.7, 4300, 'Best fields, timing of jobs and growth', 'Career houses, dasha timing for promotions, job change windows and money yogas.', { digital: true }),
  pr('report-marriage', 'report', 'Love & Marriage Report', 499, 1499, 4.8, 5100, 'Marriage timing and partner profile', 'Seventh house analysis, Manglik check, marriage windows and relationship guidance.', { digital: true }),
  pr('report-2027', 'report', 'Varshphal 2027 Forecast', 399, 1199, 4.7, 3600, 'Month-by-month guidance for 2027', 'Annual chart with monthly highlights for career, money, health and relationships.', { digital: true, tag: 'New' }),
];

export const CATEGORIES: { id: CatId; label: string; img: Img }[] = [
  { id: 'rudraksha', label: 'Rudraksha', img: P('rud-bead') },
  { id: 'bracelet', label: 'Bracelets', img: P('amethyst-br') },
  { id: 'gemstone', label: 'Gemstones', img: P('neelam') },
  { id: 'crystal', label: 'Crystals', img: P('pyrite') },
  { id: 'mala', label: 'Malas', img: P('chandan-mala') },
  { id: 'idol', label: 'Idols', img: P('ganesha') },
  { id: 'samagri', label: 'Puja Items', img: P('thali-brass') },
  { id: 'report', label: 'Reports', img: P('report-kundli') },
];

export const productById = (id?: string) => PRODUCTS.find((p) => p.id === id);
export const off = (p: { price: number; mrp: number }) => Math.round((1 - p.price / p.mrp) * 100);

// ---------------------------------------------------------------- pujas
export const SCENE: Record<string, Img> = {
  'ujjain-ghat': require('../../assets/photos/scenes/ujjain-ghat.webp'),
  'ram-ghat': require('../../assets/photos/scenes/ram-ghat.webp'),
  'kashi-aarti': require('../../assets/photos/scenes/kashi-aarti.webp'),
  'aarti-night': require('../../assets/photos/scenes/aarti-night.webp'),
  dashashwamedh: require('../../assets/photos/scenes/dashashwamedh.webp'),
  kedarnath: require('../../assets/photos/scenes/kedarnath.webp'),
  gopuram: require('../../assets/photos/scenes/gopuram.webp'),
  mysuru: require('../../assets/photos/scenes/mysuru.webp'),
  thanjavur: require('../../assets/photos/scenes/thanjavur.webp'),
  rudrabhishek: require('../../assets/photos/scenes/rudrabhishek.webp'),
  'shivling-marigold': require('../../assets/photos/scenes/shivling-marigold.webp'),
  havan: require('../../assets/photos/scenes/havan.webp'),
  deepdaan: require('../../assets/photos/scenes/deepdaan.webp'),
  'diya-row': require('../../assets/photos/scenes/diya-row.webp'),
  'hanuman-mandir': require('../../assets/photos/scenes/hanuman-mandir.webp'),
  'lakshmi-puja': require('../../assets/photos/scenes/lakshmi-puja.webp'),
  devi: require('../../assets/photos/scenes/devi.webp'),
  'ganesh-pandal': require('../../assets/photos/scenes/ganesh-pandal.webp'),
  'krishna-vrindavan': require('../../assets/photos/scenes/krishna-vrindavan.webp'),
  marigold: require('../../assets/photos/scenes/marigold.webp'),
  bells: require('../../assets/photos/scenes/bells.webp'),
  'lakshmi-idol': require('../../assets/photos/scenes/lakshmi-idol.webp'),
};

export type Puja = {
  id: string; kind: 'puja' | 'chadhava'; title: string; deity: string; temple: string; city: string; lat: number; lon: number;
  img: Img; weekday: number; // 0 = Sunday … 6 = Saturday; -1 = daily
  benefit: string; about: string; price: number; booked: number; tag?: string;
};

export const PUJAS: Puja[] = [
  { id: 'kashi-rudrabhishek', kind: 'puja', title: 'Rudrabhishek for Health & Peace', deity: 'Shiva', temple: 'Kashi Vishwanath region', city: 'Varanasi', lat: 25.31, lon: 83.01, img: SCENE.rudrabhishek, weekday: 1, benefit: 'Removes obstacles, brings calm and good health', about: 'Abhishek of the Shivling with milk, curd, honey, ghee and Ganga jal while 11 pandits chant the Rudri path. Your name and gotra are taken in the sankalp.', price: 851, booked: 12840, tag: 'Most booked' },
  { id: 'mangalnath', kind: 'puja', title: 'Mangal Dosh Nivaran Bhaat Puja', deity: 'Mangal', temple: 'Mangalnath Temple', city: 'Ujjain', lat: 23.2, lon: 75.78, img: SCENE['ujjain-ghat'], weekday: 2, benefit: 'For Manglik dosha and delays in marriage', about: 'Bhaat (cooked rice) puja at the birthplace of Mangal, believed to calm an afflicted Mars and ease marriage delays.', price: 1101, booked: 9460 },
  { id: 'shani-shanti', kind: 'puja', title: 'Shani Shanti Til-Tel Abhishek', deity: 'Shani', temple: 'Shani Dham', city: 'Ujjain', lat: 23.18, lon: 75.77, img: SCENE.havan, weekday: 6, benefit: 'Relief during Sade Sati and Saturn dasha', about: 'Til-tel abhishek, Shani stotra and havan with 23,000 Shani mantra jaap for relief from Sade Sati and Dhaiya.', price: 551, booked: 21310, tag: 'Saturday special' },
  { id: 'lakshmi-kuber', kind: 'puja', title: 'Mahalakshmi Kuber Havan for Wealth', deity: 'Lakshmi', temple: 'Mahalakshmi Temple', city: 'Kolhapur', lat: 16.7, lon: 74.22, img: SCENE['lakshmi-idol'], weekday: 5, benefit: 'Wealth, business growth and debt relief', about: 'Shri Suktam path and Kuber mantra havan on Friday for steady income and freedom from debt.', price: 1251, booked: 8120 },
  { id: 'kaal-sarp', kind: 'puja', title: 'Kaal Sarp Dosh Shanti Puja', deity: 'Shiva', temple: 'Trimbakeshwar Jyotirlinga region', city: 'Nashik', lat: 19.93, lon: 73.53, img: SCENE['shivling-marigold'], weekday: 0, benefit: 'Relief from Kaal Sarp and Rahu–Ketu afflictions', about: 'Traditional Kaal Sarp shanti with nag pujan and Rahu–Ketu mantra jaap, performed by Trimbak pandits.', price: 2100, booked: 6740 },
  { id: 'sankat-mochan', kind: 'puja', title: '108 Hanuman Chalisa Path', deity: 'Hanuman', temple: 'Sankat Mochan Hanuman Mandir', city: 'Varanasi', lat: 25.28, lon: 82.99, img: SCENE['hanuman-mandir'], weekday: 2, benefit: 'Courage, protection and freedom from fear', about: '108 recitations of the Hanuman Chalisa with sindoor and chola offering on Tuesday.', price: 501, booked: 15200 },
  { id: 'baglamukhi', kind: 'puja', title: 'Baglamukhi Shatru Vijay Havan', deity: 'Devi', temple: 'Maa Baglamukhi Temple', city: 'Nalkheda', lat: 23.84, lon: 76.24, img: SCENE.devi, weekday: 4, benefit: 'Victory in court cases and over opposition', about: 'Peetambara havan with 36,000 Baglamukhi mantra ahutis for legal matters and competition.', price: 1501, booked: 5230 },
  { id: 'navagraha', kind: 'puja', title: 'Navagraha Shanti Puja', deity: 'Navagraha', temple: 'Navagraha temples circuit', city: 'Thanjavur', lat: 10.78, lon: 79.13, img: SCENE.thanjavur, weekday: 0, benefit: 'Balances all nine planets in your chart', about: 'Navagraha homam with offerings to each planet, performed in the Thanjavur–Kumbakonam temple belt.', price: 1351, booked: 4980 },
  { id: 'ganesh', kind: 'puja', title: 'Vighnaharta Ganesh Puja', deity: 'Ganesha', temple: 'Siddhivinayak region', city: 'Mumbai', lat: 19.02, lon: 72.83, img: SCENE['ganesh-pandal'], weekday: 3, benefit: 'Smooth start for a new job, home or venture', about: 'Ganapati Atharvashirsha path with 21 durva and modak offering on Wednesday.', price: 651, booked: 7340 },
  { id: 'kedar-rudra', kind: 'puja', title: 'Rudra Path at Kedarnath’s Winter Seat', deity: 'Shiva', temple: 'Omkareshwar Temple, Ukhimath', city: 'Uttarakhand', lat: 30.52, lon: 79.09, img: SCENE.kedarnath, weekday: 1, benefit: 'Blessings of Kedarnath through the winter', about: 'While Kedarnath is snowbound, Baba Kedar is worshipped at Ukhimath. Rudra path and abhishek in your name.', price: 1551, booked: 3870, tag: 'Seasonal' },
  { id: 'meenakshi', kind: 'puja', title: 'Kumkum Archana for Marriage', deity: 'Devi', temple: 'Meenakshi Amman region', city: 'Madurai', lat: 9.92, lon: 78.12, img: SCENE.gopuram, weekday: 5, benefit: 'For a happy marriage and early alliance', about: 'Lalitha Sahasranama kumkum archana with your sankalp for marriage and harmony.', price: 751, booked: 4410 },
  { id: 'chamundeshwari', kind: 'puja', title: 'Durga Saptashati Path', deity: 'Devi', temple: 'Chamundi Hills region', city: 'Mysuru', lat: 12.27, lon: 76.67, img: SCENE.mysuru, weekday: 5, benefit: 'Protection and strength for the family', about: 'Complete Durga Saptashati recitation with havan on Friday.', price: 1101, booked: 3960 },
  // Chadhava (offerings)
  { id: 'ganga-deepdaan', kind: 'chadhava', title: 'Deep Daan at Dashashwamedh Ghat', deity: 'Ganga', temple: 'Dashashwamedh Ghat', city: 'Varanasi', lat: 25.31, lon: 83.01, img: SCENE.deepdaan, weekday: -1, benefit: 'Peace for ancestors and family', about: 'Diyas floated on the Ganga during the evening aarti in your family’s name. Video shared within 24–48 hours.', price: 151, booked: 28400, tag: 'Daily' },
  { id: 'mahakal-jal', kind: 'chadhava', title: 'Bilva Patra & Jal Chadhava at Mahakal', deity: 'Shiva', temple: 'Mahakaleshwar region', city: 'Ujjain', lat: 23.18, lon: 75.77, img: SCENE['ram-ghat'], weekday: 1, benefit: 'Shiva’s blessings and inner strength', about: '108 bilva leaves and Kshipra jal offered on Monday in your name.', price: 251, booked: 19700 },
  { id: 'ganga-aarti', kind: 'chadhava', title: 'Ganga Aarti Sankalp', deity: 'Ganga', temple: 'Dashashwamedh Ghat', city: 'Varanasi', lat: 25.31, lon: 83.01, img: SCENE['kashi-aarti'], weekday: -1, benefit: 'Purification and blessings of Maa Ganga', about: 'Your sankalp taken during the grand evening Ganga aarti.', price: 201, booked: 23100 },
  { id: 'krishna-bhog', kind: 'chadhava', title: 'Makhan-Mishri Bhog for Shri Krishna', deity: 'Krishna', temple: 'Vrindavan', city: 'Mathura', lat: 27.58, lon: 77.7, img: SCENE['krishna-vrindavan'], weekday: -1, benefit: 'Love, joy and harmony at home', about: 'Makhan-mishri and tulsi bhog offered to Thakurji in Vrindavan.', price: 201, booked: 12800 },
  { id: 'devi-chunri', kind: 'chadhava', title: 'Chunri & Marigold Mala Chadhava', deity: 'Devi', temple: 'Shakti Peeth', city: 'Katra', lat: 32.99, lon: 74.93, img: SCENE.marigold, weekday: 5, benefit: 'Blessings of Maa for wishes to be fulfilled', about: 'Red chunri, marigold mala and shringar offered to the Devi on Friday.', price: 301, booked: 9600 },
  { id: 'ghanta-daan', kind: 'chadhava', title: 'Ghanta Daan (Bell Offering)', deity: 'Shiva', temple: 'Himalayan Shiva temple', city: 'Uttarakhand', lat: 30.0, lon: 79.0, img: SCENE.bells, weekday: -1, benefit: 'Fulfilment of a vow (mannat)', about: 'A brass bell offered and hung at the temple in your name, with photo proof.', price: 1100, booked: 2700 },
];

export const pujaById = (id?: string) => PUJAS.find((p) => p.id === id);

/** Next date (from today, local) that falls on the puja's weekday. Daily pujas → tomorrow. */
export function nextPujaDate(p: Puja, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  if (p.weekday < 0) { d.setDate(d.getDate() + 1); return d; }
  const add = (p.weekday - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + add);
  return d;
}

export const pujaWhen = (p: Puja) => {
  const d = nextPujaDate(p);
  const pc = computePanchang(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 7, 0), p.lat, p.lon);
  return { date: d, label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), tithi: `${pc.paksha} ${pc.tithi}` };
};

export const PUJA_PACKAGES = [
  { id: 'single', label: 'Individual', people: 1, mult: 1 },
  { id: 'couple', label: 'Couple', people: 2, mult: 1.5 },
  { id: 'family', label: 'Family', people: 4, mult: 2.4 },
  { id: 'joint', label: 'Joint family', people: 6, mult: 3.2 },
] as const;

// ---------------------------------------------------------------- social proof
export const REVIEWS = [
  { name: 'Sneha R.', city: 'Pune', expert: 'shruti-tripathi', rating: 5, text: 'She told me my marriage talks would move after March. Engagement happened in April. Very calm and kind.' },
  { name: 'Arjun M.', city: 'Bengaluru', expert: 'gurpreet-bedi', rating: 5, text: 'Exact window for my job switch. Got the offer in the second week he mentioned. Already recommended to friends.' },
  { name: 'Pooja S.', city: 'Lucknow', expert: 'hariom-shastri', rating: 5, text: 'Panditji explained my dasha in simple Hindi and gave free remedies first. No pressure to buy anything.' },
  { name: 'Rahul K.', city: 'Delhi', expert: 'mahendra-rathore', rating: 4, text: 'Lal Kitab remedies were simple and cheap. Things at home have been much more peaceful.' },
  { name: 'Divya N.', city: 'Chennai', expert: 'meenakshi-iyer', rating: 5, text: 'Very detailed reading, she even spotted my health concern year correctly. Felt like talking to family.' },
  { name: 'Manish T.', city: 'Indore', expert: 'gopal-joshi', rating: 5, text: 'Prashna answer for my property deal was spot on. The deal closed exactly as he said.' },
];

export const PRODUCT_REVIEWS = [
  { name: 'Kiran P.', city: 'Surat', rating: 5, text: 'Genuine quality, came with certificate and a nice box. Feeling much calmer.' },
  { name: 'Anjali V.', city: 'Jaipur', rating: 5, text: 'Exactly like the photos. Delivered in 3 days. Bought one more for my mother.' },
  { name: 'Sameer A.', city: 'Mumbai', rating: 4, text: 'Good finish and weight. Packaging could be better but product is great.' },
];

export const ACTIVITY_NAMES = ['Riya', 'Amit', 'Neha', 'Vikas', 'Sonal', 'Harsh', 'Kavya', 'Rohit', 'Ishita', 'Manoj', 'Pallavi', 'Deepak', 'Anita', 'Suresh', 'Meghna', 'Tarun'];
export const ACTIVITY_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Jaipur', 'Indore', 'Lucknow', 'Patna', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Kolkata', 'Bhopal', 'Surat', 'Nagpur', 'Dubai', 'London'];

export const RECHARGE_PACKS = [
  { amount: 100, bonus: 0 },
  { amount: 200, bonus: 20 },
  { amount: 500, bonus: 75, popular: true },
  { amount: 1000, bonus: 200 },
  { amount: 2000, bonus: 500 },
  { amount: 5000, bonus: 1500 },
];
