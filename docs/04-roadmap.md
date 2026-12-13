# Roadmap, resources, human tasks

## Phase 0 — Prototype (6 Dec 2026) ✅ target
Android APK with full idea visible: AI chat live, kundli/matching/panchang/horoscope live, marketplace/store/puja/wallet as complete UI.

## v1.0 preview — 13 Dec 2026 ✅
Light redesign, real photos (Pexels), 26 experts, 55 products, 18 pujas, Veda voice call, expert call (simulated), Supabase test DB (project `kpx-core-test`, ref oseqrmlgpqlqrejmdxrb, Mumbai, schema in `supabase/migrations/0001_init.sql`, seed in `supabase/seed.sql`).
Before public launch: real experts + photos, payments, move Gemini key behind an Edge Function, captcha on anonymous sign-in, wallet credits only via server function (clients can currently insert their own wallet rows in the test DB), production Supabase project.

## iOS decision (13 Dec 2026)
Demo audience uses iPhones. Facts checked: putting our own app on anyone else's iPhone needs the Apple Developer Program ($99/yr) → TestFlight. Expo Go only opens projects owned by the viewer's Expo account/org (since May 2026). Free options: cable install on our own iPhone (needs Xcode + free Apple ID, 7-day expiry) or a web-app link (Safari, Add to Home Screen). User put iOS on hold pending co-founder; Android fixes first. Xcode not yet installed on this Mac.

## Phase 1 — Real MVP (2–4 weeks)
- Supabase: auth (Google + email OTP; phone OTP when SMS budget exists), profiles, chats, wallet ledger, orders.
- Move AI key behind Supabase Edge Function; rate limiting; usage metering.
- Astrologer app (same codebase, role switch) + onboarding/KYC flow.
- Real-time human chat (Supabase Realtime), per-minute billing in Postgres functions.
- Razorpay test → live (needs business entity + KYC).

## Phase 2 — Launch (4–8 weeks)
- Agora voice/video calls, push notifications, admin web, store fulfilment (dropship partner), puja partner temples, Play Store release, then iOS.

## Human tasks (cannot be done by Claude)
- Google AI Studio key (free) — needed today.
- Company registration, bank account, Razorpay KYC.
- Recruit + verify 10–20 astrologers (ops), set revenue share.
- Store sourcing (bracelet/rudraksha supplier or dropship), product photos.
- Temple partnerships for puja/chadhava.
- Trademark + domain for brand name; privacy policy, terms, astrology disclaimer.
- Google Play ($25 one-time), Apple Developer ($99/yr) at launch.
- Interns: 1 ops (astrologer onboarding/support), 1 content/social (reels, horoscope posts) when launching.

## Costs (prototype) = ₹0
Gemini free tier, Supabase free, Expo free, local APK builds, Open-Meteo free geocoding.
