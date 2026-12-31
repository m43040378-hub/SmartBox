#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# SmartBox — Android APK build (no Gradle, no Android Studio required)
#
#   Usage:  bash android/build-apk.sh
#
# Requirements (auto-detected, or set explicitly):
#   ANDROID_HOME / ANDROID_SDK_ROOT  SDK with platforms;android-34 + build-tools;34.0.0
#   JAVA_HOME                        JDK 17 (javac, keytool)
#
# What it does:
#   1. Copies the web app (index.html, css/, js/, assets/, manifest, sw.js) into
#      app/src/main/assets/www so the APK ships the exact same files as the web.
#   2. Compiles resources with aapt2 and links a base APK (minSdk 24, targetSdk 34).
#   3. Compiles MainActivity.java with javac and dexes it with d8.
#   4. Adds classes.dex, aligns with zipalign and signs with a debug keystore
#      (~/.android/debug.keystore, created automatically if missing).
#   5. Verifies the signature and prints the APK path.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ANDROID_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$ANDROID_DIR/.." && pwd)"
MAIN_DIR="$ANDROID_DIR/app/src/main"
BUILD_DIR="$ANDROID_DIR/build"
DIST_DIR="$ANDROID_DIR/dist"
ASSETS_WWW="$MAIN_DIR/assets/www"
PKG_PATH="com/smartbox/app"

log()  { printf '\033[1;35m▸\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

# ── 1. Locate the SDK ────────────────────────────────────────────────────────
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ]; then
  for candidate in "$HOME/Android/Sdk" "$HOME/Library/Android/sdk" /opt/android-sdk /usr/local/lib/android/sdk; do
    if [ -d "$candidate" ]; then SDK="$candidate"; break; fi
  done
fi
[ -n "$SDK" ] && [ -d "$SDK" ] || fail "Android SDK not found. Set ANDROID_HOME to your SDK folder."

BUILD_TOOLS="${BUILD_TOOLS_VERSION:-}"
if [ -n "$BUILD_TOOLS" ] && [ -d "$SDK/build-tools/$BUILD_TOOLS" ]; then
  BT="$SDK/build-tools/$BUILD_TOOLS"
else
  BT="$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -n 1 || true)"
fi
[ -n "$BT" ] && [ -x "$BT/aapt2" ] || fail "No build-tools found under $SDK/build-tools (install build-tools;34.0.0)."

PLATFORM="${PLATFORM_VERSION:-android-34}"
ANDROID_JAR="$SDK/platforms/$PLATFORM/android.jar"
if [ ! -f "$ANDROID_JAR" ]; then
  ALT="$(ls -d "$SDK"/platforms/android-* 2>/dev/null | sort -V | tail -n 1 || true)"
  [ -n "$ALT" ] && [ -f "$ALT/android.jar" ] && ANDROID_JAR="$ALT/android.jar" || fail "No Android platform found under $SDK/platforms (install platforms;android-34)."
fi
log "SDK: $SDK · build-tools: $(basename "$BT") · platform jar: ${ANDROID_JAR#$SDK/}"

# ── 2. Locate a JDK ──────────────────────────────────────────────────────────
if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/javac" ]; then
  JAVAC="$JAVA_HOME/bin/javac"; KEYTOOL="$JAVA_HOME/bin/keytool"
elif command -v javac >/dev/null 2>&1; then
  JAVAC="$(command -v javac)"; KEYTOOL="$(command -v keytool)"
else
  fail "JDK 17 not found. Set JAVA_HOME to a JDK installation."
fi
export PATH="$(dirname "$JAVAC"):$PATH"   # aapt2/d8/apksigner wrappers call `java` from PATH
export JAVA_HOME="${JAVA_HOME:-$(cd "$(dirname "$JAVAC")/.." && pwd)}"
log "JDK: $("$JAVAC" -version 2>&1 | head -n 1)"

# ── 3. Version ───────────────────────────────────────────────────────────────
VERSION_NAME="$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' "$MAIN_DIR/AndroidManifest.xml" | head -n 1)"
VERSION_CODE="$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' "$MAIN_DIR/AndroidManifest.xml" | head -n 1)"
[ -n "$VERSION_NAME" ] || fail "versionName not found in AndroidManifest.xml"
log "Building SmartBox v${VERSION_NAME} (versionCode ${VERSION_CODE})"

# ── Signing config ───────────────────────────────────────────────────────────
# Default: auto-created debug keystore (~/.android/debug.keystore) → *-debug.apk
# Release: KEYSTORE=/path/to.jks STORE_PASS=… [KEY_PASS=…] [KEY_ALIAS=smartbox]
#          → SmartBox-v<version>.apk
if [ -n "${KEYSTORE:-}" ]; then
  [ -f "$KEYSTORE" ] || fail "KEYSTORE file not found: $KEYSTORE"
  [ -n "${STORE_PASS:-}" ] || fail "STORE_PASS is required when KEYSTORE is set."
  KEY_PASS="${KEY_PASS:-$STORE_PASS}"
  KEY_ALIAS="${KEY_ALIAS:-smartbox}"
  APK_NAME="SmartBox-v${VERSION_NAME}.apk"
  SIGN_LABEL="release key '$KEY_ALIAS'"
else
  KEYSTORE="${DEBUG_KEYSTORE:-$HOME/.android/debug.keystore}"
  STORE_PASS="android"
  KEY_PASS="android"
  KEY_ALIAS="androiddebugkey"
  APK_NAME="SmartBox-v${VERSION_NAME}-debug.apk"
  SIGN_LABEL="debug key"
fi

# ── 4. Sync the web app into assets/www ──────────────────────────────────────
log "Syncing web app → app/src/main/assets/www"
rm -rf "$ASSETS_WWW"
mkdir -p "$ASSETS_WWW/assets"
cp "$ROOT_DIR/index.html" "$ROOT_DIR/manifest.webmanifest" "$ROOT_DIR/sw.js" "$ASSETS_WWW/"
cp -R "$ROOT_DIR/css" "$ASSETS_WWW/css"
cp -R "$ROOT_DIR/js" "$ASSETS_WWW/js"
cp -R "$ROOT_DIR/assets/fonts" "$ASSETS_WWW/assets/fonts"
cp -R "$ROOT_DIR/assets/icons" "$ASSETS_WWW/assets/icons"
cp "$ROOT_DIR/assets/favicon.svg" "$ASSETS_WWW/assets/favicon.svg"
printf 'www assets: %s files\n' "$(find "$ASSETS_WWW" -type f | wc -l | tr -d ' ')"

# ── 5. Compile & link resources ──────────────────────────────────────────────
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$BUILD_DIR/apk" "$DIST_DIR"

log "aapt2 compile + link"
"$BT/aapt2" compile --dir "$MAIN_DIR/res" -o "$BUILD_DIR/res.zip"
"$BT/aapt2" link \
  -o "$BUILD_DIR/apk/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$MAIN_DIR/AndroidManifest.xml" \
  -A "$MAIN_DIR/assets" \
  --java "$BUILD_DIR/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay \
  "$BUILD_DIR/res.zip"

# ── 6. Compile Java → classes → dex ──────────────────────────────────────────
log "javac"
find "$MAIN_DIR/java" "$BUILD_DIR/gen" -name '*.java' > "$BUILD_DIR/sources.txt"
# --release 8 gives Java 8 language + platform APIs (lambdas are desugared later
# by d8); android.jar on the classpath supplies the Android framework classes.
set +e
"$JAVAC" -nowarn --release 8 -encoding UTF-8 -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/classes" @"$BUILD_DIR/sources.txt" 2> "$BUILD_DIR/javac.log"
JAVAC_STATUS=$?
set -e
grep -v -E 'obsolete|deprecat|suppress warnings' "$BUILD_DIR/javac.log" >&2 || true
[ "$JAVAC_STATUS" -eq 0 ] || fail "javac failed (see $BUILD_DIR/javac.log)"
[ -f "$BUILD_DIR/classes/$PKG_PATH/MainActivity.class" ] || fail "javac did not produce MainActivity.class"

log "d8"
find "$BUILD_DIR/classes" -name '*.class' > "$BUILD_DIR/classes.txt"
"$BT/d8" --release --min-api 24 --lib "$ANDROID_JAR" --output "$BUILD_DIR/dex" @"$BUILD_DIR/classes.txt"

# ── 7. Package, align, sign ──────────────────────────────────────────────────
log "package + zipalign"
cp "$BUILD_DIR/apk/base.apk" "$BUILD_DIR/apk/unaligned.apk"
(cd "$BUILD_DIR/dex" && zip -q -j "$BUILD_DIR/apk/unaligned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD_DIR/apk/unaligned.apk" "$BUILD_DIR/apk/aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  log "Creating debug keystore at $KEYSTORE"
  mkdir -p "$(dirname "$KEYSTORE")"
  "$KEYTOOL" -genkeypair -v \
    -keystore "$KEYSTORE" -storepass "$STORE_PASS" -keypass "$KEY_PASS" \
    -alias "$KEY_ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi

log "apksigner ($SIGN_LABEL)"
export STORE_PASS KEY_PASS
"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-pass env:STORE_PASS --key-pass env:KEY_PASS \
  --ks-key-alias "$KEY_ALIAS" \
  --min-sdk-version 24 --max-sdk-version 34 \
  --out "$DIST_DIR/$APK_NAME" \
  "$BUILD_DIR/apk/aligned.apk"
rm -f "$DIST_DIR/$APK_NAME.idsig"

log "verify"
"$BT/apksigner" verify --min-sdk-version 24 --verbose "$DIST_DIR/$APK_NAME" | grep -E 'Verifies|Verified using' | sed 's/^/    /'
"$BT/aapt2" dump badging "$DIST_DIR/$APK_NAME" | grep -E "^package:|^sdkVersion:|^targetSdkVersion:|^application-label:|^launchable-activity:" | sed 's/^/    /'

SIZE="$(du -h "$DIST_DIR/$APK_NAME" | cut -f1)"
printf '\n\033[1;32m✔ APK ready:\033[0m %s (%s)\n' "$DIST_DIR/$APK_NAME" "$SIZE"
