#!/usr/bin/env bash
# Builds a shareable release APK locally (arm64 phones only, signed with the debug key).
# Usage: bash scripts/build-apk.sh          (from mobile/)
# Output: ../SkyVeda-preview.apk
set -euo pipefail
cd "$(dirname "$0")/.."

export JAVA_HOME="$HOME/Library/Java/JavaVirtualMachines/jdk-17.0.21.1+2/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

# Generate the native project the first time (or after app.json / native deps change).
if [ ! -d android ]; then
  CI=1 npx expo prebuild -p android --no-install
fi

# Java cannot reach GitHub's release host from this network (curl can), so fetch Gradle with curl
# once, check its checksum, and point the wrapper at the local copy.
wrapper=android/gradle/wrapper/gradle-wrapper.properties
gv=$(sed -n 's/.*gradle-\([0-9.]*\)-bin\.zip.*/\1/p' "$wrapper")
zip="$HOME/.gradle/local-dists/gradle-$gv-bin.zip"
if [ ! -f "$zip" ]; then
  mkdir -p "$(dirname "$zip")"
  curl -fL --retry 3 -sS -o "$zip" "https://services.gradle.org/distributions/gradle-$gv-bin.zip"
  want=$(curl -fsSL "https://services.gradle.org/distributions/gradle-$gv-bin.zip.sha256")
  [ "$(shasum -a 256 "$zip" | cut -d' ' -f1)" = "$want" ] || { rm -f "$zip"; echo "Gradle checksum mismatch"; exit 1; }
fi
sed -i '' "s|^distributionUrl=.*|distributionUrl=file\\\\://$zip|" "$wrapper"

# One ABI keeps the build fast and the APK small; every modern Android phone is arm64.
props=android/gradle.properties
grep -q '^reactNativeArchitectures=' "$props" \
  && sed -i '' 's/^reactNativeArchitectures=.*/reactNativeArchitectures=arm64-v8a/' "$props" \
  || echo 'reactNativeArchitectures=arm64-v8a' >> "$props"
grep -q '^org.gradle.jvmargs=' "$props" \
  && sed -i '' 's/^org.gradle.jvmargs=.*/org.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=768m/' "$props" \
  || echo 'org.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=768m' >> "$props"

(cd android && ./gradlew assembleRelease --console=plain)

cp android/app/build/outputs/apk/release/app-release.apk ../SkyVeda-preview.apk
ls -lh ../SkyVeda-preview.apk
