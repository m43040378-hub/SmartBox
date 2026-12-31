# SmartBox for Android

A tiny, dependency-free **WebView shell** that wraps the exact same web app that lives at the repository root. No Gradle, no Capacitor, no Android Studio project — just one `Activity`, a manifest, resources and a shell script.

| | |
| --- | --- |
| Package | `com.smartbox.app` |
| App name | SmartBox |
| Version | `0.1.0` (versionCode `1`) |
| Min Android | 7.0 Nougat (API 24) |
| Target / compile SDK | 34 (Android 14) |
| Signing | debug key (`~/.android/debug.keystore`, alias `androiddebugkey`) |
| Size | ~0.6 MB |

## How it works

- The web app is copied into `app/src/main/assets/www/` at build time (git-ignored, always in sync with the repo root).
- `MainActivity` loads `https://appassets.androidplatform.net/index.html` and intercepts every request to that host in `shouldInterceptRequest()`, serving the matching file from `assets/www` with the right MIME type. ES modules, `localStorage`, the web manifest and relative URLs therefore behave exactly as they do on the web — no `file://` quirks.
- External links (`http`/`https` to any other host, `mailto:`, `tel:`) open in the system browser.
- The hardware/gesture **Back** button navigates the app's history (`#/chat`, `#/models`, …) before leaving.
- The status bar area uses the app's dark colour; the web view resizes for the soft keyboard (`adjustResize`).

### Native bridge — `window.SmartBoxNative`

`MainActivity` registers a small JavaScript interface via `addJavascriptInterface`. The web app detects it (`js/core/utils.js`) and prefers it over browser APIs:

| Method | Used for |
| --- | --- |
| `isNative()` | feature detection |
| `getVersion()` | Android version name |
| `toast(message)` | native toast (optional) |
| `copyToClipboard(text)` | clipboard fallback when `navigator.clipboard` is unavailable |
| `saveFile(filename, content, mime)` | backup export — saves to `Downloads/SmartBox/` on Android 10+ via MediaStore (no storage permission needed), or the app's Downloads folder on Android 7–9 |

If the bridge is absent (normal browser), the web app falls back to `navigator.clipboard` and a regular `<a download>` blob download.

The offline service worker is **not** registered inside the app (`registerOfflineShell()` skips it when the bridge exists) because every asset already ships inside the APK.

### Permissions

- `INTERNET` — only needed for **live** AI API calls (demo mode works fully offline).
- `ACCESS_NETWORK_STATE` — declared for future connectivity checks.
- No storage, location, camera or microphone permissions.

## Build the APK

Requirements:

- **JDK 17** (`javac`, `keytool`)
- **Android SDK** with `platforms;android-34` and `build-tools;34.0.0` (the script looks at `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `~/Android/Sdk`, `/opt/android-sdk` and `/usr/local/lib/android/sdk`)

```bash
bash android/build-apk.sh
```

The script runs the whole pipeline manually — no Gradle download needed:

1. copies `index.html`, `css/`, `js/`, `assets/fonts`, `assets/icons`, `manifest.webmanifest` and `sw.js` into `app/src/main/assets/www/`
2. `aapt2 compile` + `aapt2 link` → resources + base APK (`minSdk 24`, `targetSdk 34`)
3. `javac --release 8` → `d8 --release --min-api 24` → `classes.dex`
4. `zipalign` + `apksigner sign` (creates the debug keystore on first run)
5. verifies the signature and prints the APK path

Output: `android/dist/SmartBox-v0.1.0-debug.apk`.

Optional environment variables: `ANDROID_HOME`, `BUILD_TOOLS_VERSION`, `PLATFORM_VERSION`, `DEBUG_KEYSTORE`, and `KEYSTORE` / `STORE_PASS` / `KEY_PASS` / `KEY_ALIAS` for release signing.

You can also run the **Actions → Android APK** workflow on GitHub; it installs the SDK packages and uploads the APK as an artifact.

## Install on a phone

1. Copy `SmartBox-v0.1.0-debug.apk` to the device (or download it from the GitHub release).
2. Open it and allow *Install unknown apps* for the file manager/browser when prompted.
3. Launch **SmartBox** from the home screen.

> The APK is signed with the standard Android **debug** key. That is fine for sideloading and personal use, but stores (Google Play) require a private release key — see below.

## Release signing (for a future store release)

By default the script signs with the debug key and names the output `SmartBox-v0.1.0-debug.apk`. To sign with your own key instead, create a keystore and pass it through environment variables — the output then becomes `SmartBox-v0.1.0.apk`:

```bash
keytool -genkeypair -keystore smartbox-release.jks -alias smartbox -keyalg RSA -keysize 2048 -validity 10000
KEYSTORE=smartbox-release.jks STORE_PASS='…' KEY_PASS='…' KEY_ALIAS=smartbox bash android/build-apk.sh
```

> Keep `smartbox-release.jks` and its passwords private (they are git-ignored). A store release also needs `versionCode` bumped for every upload.

## Bumping the version

1. `android/app/src/main/AndroidManifest.xml` → `android:versionName` and `android:versionCode`
2. `package.json` → `version`
3. `js/views/about.js` → `APP_VERSION`
4. `sw.js` → `SHELL_VERSION` (cache name)
5. `CHANGELOG.md`

## Source layout

```text
android/
├── build-apk.sh                     # the whole build pipeline
├── README.md
└── app/src/main/
    ├── AndroidManifest.xml
    ├── java/com/smartbox/app/MainActivity.java
    ├── res/
    │   ├── values/{strings,colors,styles}.xml
    │   └── mipmap-*/                # legacy + adaptive launcher icons
    └── assets/www/                  # generated at build time (git-ignored)
```

## Verification done in CI/sandbox

- `aapt2 dump badging` → package `com.smartbox.app`, versionName `0.1.0`, sdkVersion 24, targetSdk 34, label `SmartBox`, launchable activity `com.smartbox.app.MainActivity`.
- `apksigner verify` → APK Signature Scheme v2 + v3 verified.
- The bundled `assets/www` was served over HTTP and smoke-tested in headless Chromium (boot, fonts, five views, zero console errors).
- **Not tested on a physical device or emulator** in the build sandbox (no hardware virtualization available). Please report anything unusual after installing.
