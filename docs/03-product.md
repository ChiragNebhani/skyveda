# Product: features, flows, prototype status

Legend: ✅ works in prototype · 🟡 full UI, backend/integration pending · ⏳ later

## App structure (v1.0 preview, 13 Dec 2026)
Light, warm theme (bg #FAF8F5, saffron #E5650B primary, violet for Veda). Phosphor icons (deep imports). Fraunces + Inter. Onboarding keeps the dark night look on purpose (user liked it).
Tabs: **Home · Experts · Veda AI (centre) · Puja · Shop**. Profile opens from the home avatar.

**v1.1 (13 Dec 2026, versionCode 3):** UI fix pass after the user's own install, tested screen by screen on an Android 16 emulator (also 360 dp + large font). Notable: AI replies are now one request per answer (Android expo/fetch streaming cut replies off), lite model first (main Flash models took 47 s–5 min), language matches the user's message, status-bar backdrop (`StatusBarBackdrop` in ui.tsx), keyboard avoidance on Android (`behavior="padding"`; edge-to-edge means adjustResize does nothing), hardware back steps (`useBackStep` in lib/back.ts), font scale capped at 1.2 (`FS`). Chat messages now sync to Supabase (`chat_messages`).

## Feature list
| Feature | Status | Notes |
|---|---|---|
| Onboarding (name, DOB, time, place) | ✅ | Open-Meteo geocoding. |
| Kundli + family kundlis | ✅ | Save charts for spouse/kids/parents (`kundlis` in store + DB). |
| Kundli matching | ✅ | Pick a saved kundli or enter a partner; result offers Veda + expert. |
| Panchang, daily horoscope | ✅ | Computed / AI cached per day. |
| **Veda AI chat** | ✅ | Gemini 3.5-flash, chart-aware. |
| **Veda AI voice call** | ✅ | `lib/voice.ts`: on-device speech recognition (expo-speech-recognition, en-IN/hi-IN) → streaming Gemini → sentence-by-sentence TTS (expo-speech, Google voices). First 5 min free (`freeCallSecs`), then ₹5/min. Typed fallback when no mic/recogniser. |
| Expert chat | 🟡 | First 5 min free, per-minute billing, rating ≤2 → refund. Replies AI-simulated in preview (labelled). |
| **Expert voice call** | 🟡 | Same voice engine, expert persona + gender voice; labelled AI-simulated. Real calls need Agora/LiveKit + astrologer app. |
| 26 experts with photos | 🟡 | Pexels stock portraits (licence OK for app use, but must not imply endorsement) — replace with real onboarded experts before public launch. |
| Store: 55 products, 8 categories | 🟡 | Real photos; cart, coupon SKY10, UPI/card/wallet/COD (no real payment yet). Order tracking timeline. |
| Puja & Chadhava: 12 + 6 | 🟡 | Temple photos, next date + computed tithi at temple coords, packages, name/gotra sankalp, booking in Orders. |
| Wallet, recharge packs | 🟡 | Razorpay later. |
| Prediction Journal → expert accuracy | 🟡 | USP; local + synced. |
| Search (experts, products, pujas) | ✅ | |
| Support / FAQ / No-Fear Promise | ✅ | |
| Cloud sync (Supabase test project) | ✅ | `lib/sync.ts`: plain fetch (no SDK), anonymous auth on launch, background push of profile, kundlis, wallet txns, orders, consultations, predictions. Owner-only RLS verified. |
| Login (phone OTP / Google) | ⏳ | Link to the anonymous user later. |
| Real human chat & calls | ⏳ | Supabase Realtime + Agora + astrologer app. |
| Payments | ⏳ | Razorpay (INR) + Stripe (intl). |
| Admin panel, website | ⏳ | Next. |

## USP (what we say vs AstroTalk)
1. Veda: chart-aware AI astrologer you can chat **or call**, Hindi/English/Hinglish, ₹5/min vs ₹30–100/min humans.
2. Accuracy you can see: Prediction Journal → each expert's real accuracy score.
3. Honest pricing: rate shown before start, first 5 min free, 1–2★ = refund, No-Fear Promise.
4. One app: consult + remedies store + temple pujas, with family kundlis.

## Key flows
- First open → splash → 3-slide value intro → birth details → home (chart computed instantly).
- Ask Veda → type or tap suggestion → answer (typewriter reveal) → follow-ups → "Talk to a human expert" CTA.
- Astrologer → profile (accuracy, price, languages) → "Start chat · ₹X/min" → wallet check → session (cost meter) → end → rate + log predictions.
- Store → product → add to cart → cart → checkout (address, pay) → order confirmation.
- Puja → temple/puja → choose package → name + gotra → pay → video proof later.

## Monetisation
1. Human consultations (platform keeps ~40–50% at start; in-house pandits on fixed share, e.g. 80/20 as founder suggested).
2. Veda AI: free daily messages, then credits or **SkyVeda Plus** subscription.
3. Store (bracelets/rudraksha/gems): high margin, dropship/inventory-light first.
4. Puja/chadhava commissions.
5. Premium PDF reports (kundli, matching, yearly).
6. Fallback: white-label SaaS (kundli engine / full astro app) for other businesses.
