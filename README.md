# SkyVeda

Ancient wisdom. Instant clarity. An astrology app prototype: Veda (AI astrologer, chat and voice call), expert chat/call, kundli and matching, daily horoscope, panchang, temple pujas and a store.

## Layout

- `mobile/`: the app (Expo SDK 58, React Native, TypeScript, expo-router). Screens live in `mobile/src/app`.
- `supabase/`: database schema (`migrations/`) and seed data for the test project.
- `docs/`: research, brand, product status and roadmap.
- `screenshots/`: app screenshots.

## Run it

1. `cd mobile && npm install`
2. Copy `mobile/.env.example` to `mobile/.env` and fill in the keys (never commit `.env`).
3. `npx expo start` (Android emulator, device, or `--web`).

Android APK: `bash mobile/scripts/build-apk.sh` (needs JDK 17 and the Android SDK; see the script).
