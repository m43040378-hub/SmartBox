# Changelog

All notable changes to SmartBox are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] — 2027-01-01

First public release. SmartBox is a client-side, dependency-free web app with an Android WebView shell.

### Added

- **Glassmorphic dark UI** with three themes (Obsidian, Midnight, Daylight), soft background lighting, measured animations and responsive layouts for phones and desktops.
- **Bilingual interface** — Persian (RTL) and English (LTR) with ~320 translated strings, locale-aware digits, dates and fonts; layout direction, typography and spacing switch with the language. Vazirmatn is bundled locally.
- **Chat dashboard** — welcome hero with quick-start prompts, composer with send/stop, streaming demo replies, safe Markdown rendering with copy buttons for messages and code blocks, regenerate, and keyboard shortcuts.
- **Model picker** — searchable, grouped by provider, shows API-key status and live/demo mode.
- **Five providers, 20 models** — OpenAI, Google Gemini, OpenRouter, Groq and NVIDIA behind one shared provider contract (`js/providers/`), with request builders, SSE streaming parsers, key validation and connection tests ready for real API calls.
- **Simulated mode by default** — streamed, delayed demo responses from `js/services/simulator.js`; no network request leaves the browser until a key is saved and live mode is enabled.
- **Sidebar** — Chat, AI Models, History, Settings, About SmartBox, plus recent conversations, the active model and connection status.
- **History** — search, filter, open, rename, delete, clear all and "continue as new chat", stored in `localStorage`.
- **Settings** — language, theme, default provider/model, connection mode, API keys per provider, interface options (font size, glass opacity, density, animations), JSON export/import and full reset.
- **About** — live stats, supported providers, tech stack, FAQ and update check.
- **PWA support** — web manifest, icons and an offline service worker (skipped inside the Android shell, where assets are already local).
- **Android app** — `android/` contains a dependency-free WebView shell (`com.smartbox.app`, minSdk 24, targetSdk 34) with an adaptive icon, native clipboard, backup export straight to `Downloads/SmartBox`, external links in the system browser and a `build-apk.sh` script that builds a debug-signed APK without Gradle.
- **GitHub Actions workflow** that builds the APK on every tag and uploads it as an artifact.

### Known limitations

- Live API calls go directly from the browser/WebView to the provider and may be blocked by CORS; keys are stored only in this device's `localStorage`.
- File and image attachments in chat are UI-only for now (a toast explains that the feature is coming).
- The APK is signed with the Android debug key, suitable for sideloading and testing — not for store distribution.
