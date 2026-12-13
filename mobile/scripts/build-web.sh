#!/usr/bin/env bash
# Builds the web version for iPhone reviewers (open the link in Safari, then Share > Add to Home Screen).
# Usage: bash scripts/build-web.sh   (from mobile/)
# Output: ../SkyVeda-web  -> drag that folder onto https://app.netlify.com/drop
# Note: like the APK, the web build contains the EXPO_PUBLIC_ keys from .env. Share the link privately.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=../SkyVeda-web
rm -rf "$OUT"
npx expo export --platform web --output-dir "$OUT"
for s in 180 192 512; do
  name=$([ "$s" = 180 ] && echo apple-touch-icon.png || echo "icon-$s.png")
  sips -s format png -z "$s" "$s" assets/images/icon.png --out "$OUT/$name" >/dev/null
done
node scripts/web-finish.mjs "$OUT"
echo "Web build ready: $OUT"
