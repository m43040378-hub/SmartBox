# SmartBox

**یک جعبه، همه‌ی هوش‌ها.** · **One box, every AI.**

> محیطی هوشمند، مدرن و یکپارچه برای دسترسی به ابزارهای هوش مصنوعی — ساخته‌شده با HTML، CSS و JavaScript خالص.
> A modern, glassmorphic hub for talking to AI models from several providers — built with plain HTML, CSS and JavaScript.

**نسخه‌ی وب / Web version: `0.1.0`** · **APK: [v0.2.0](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.2.0)** · وب‌اپ (PWA) + اپلیکیشن اندروید (WebView) · [تغییرات / Changelog](CHANGELOG.md) · [Release v0.1.0](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.1.0)

| دسکتاپ / Desktop | موبایل / Mobile |
| --- | --- |
| ![داشبورد چت SmartBox](docs/screenshots/desktop-chat.png) | ![چت SmartBox روی موبایل](docs/screenshots/mobile-chat.png) |
| ![انتخاب‌گر مدل](docs/screenshots/desktop-models.png) | ![منوی کناری موبایل](docs/screenshots/mobile-sidebar.png) |

---

## فهرست

- [فارسی](#فارسی) — [امکانات](#-امکانات) · [حالت نمایشی و اتصال واقعی](#-حالت-نمایشی-و-اتصال-واقعی) · [اجرا](#-اجرا-روی-وب) · [اندروید](#-نسخه‌ی-اندروید-apk) · [ساختار](#-ساختار-پروژه) · [نقشه‌ی راه](#-نقشه‌ی-راه)
- [English](#english)

---

## فارسی

**SmartBox** یک وب‌اپلیکیشن کاملاً سمت‌کلاینت است: بدون فریم‌ورک، بدون مرحله‌ی build، بدون فونت یا اسکریپت خارجی. همه‌چیز داخل همین مخزن است و همین فایل‌ها داخل اپلیکیشن اندروید هم اجرا می‌شوند.

### ✨ امکانات

- **طراحی**: تم تیره‌ی شیشه‌ای (Glassmorphism) به‌صورت پیش‌فرض با پس‌زمینه‌ی تیره، شبکه و هاله‌های نورانی ملایم، انیمیشن‌های نرم و طراحی واکنش‌گرا برای موبایل و دسکتاپ. سه تم در دسترس است: **Obsidian** (تیره‌ی پیش‌فرض)، **Midnight** (تیره‌تر) و **Daylight** (روشن).
- **دوزبانگی کامل**: فارسی (RTL) و انگلیسی (LTR). تغییر زبان، جهت صفحه، فونت، فاصله‌ها و اعداد/تاریخ را عوض می‌کند. فونت [Vazirmatn](https://github.com/rastikerdar/vazirmatn) به‌صورت محلی همراه پروژه است.
- **داشبورد چت**: لوگو و نام SmartBox، پیام خوش‌آمدگویی، پیشنهادهای شروع سریع، بخش گفت‌وگو، کادر تایپ با دکمه‌ی ارسال/توقف، دکمه‌ی انتخاب مدل، تاریخچه‌ی گفتگوها و دکمه‌ی «گفت‌وگوی جدید».
  - پاسخ نمایشی به‌صورت تدریجی (streaming) با تأخیر طبیعی، قابل توقف
  - رندر امن Markdown (بدون HTML خام)، بلوک کد با دکمه‌ی کپی، کپی پیام، تولید دوباره‌ی پاسخ
  - ارسال با `Enter` و خط جدید با `Shift + Enter`، ذخیره‌ی پیش‌نویس
- **پنج ارائه‌دهنده، ۲۰ مدل**: OpenAI، Google Gemini، OpenRouter، Groq و NVIDIA. انتخاب‌گر مدل با جست‌وجو، گروه‌بندی بر اساس ارائه‌دهنده و نمایش وضعیت کلید API.
- **منوی کناری شیشه‌ای**: Chat، AI Models، History، Settings، About SmartBox — به‌علاوه‌ی گفتگوهای اخیر، مدل فعال و وضعیت اتصال. روی موبایل به‌صورت کشویی (drawer) باز می‌شود.
- **تاریخچه**: جست‌وجو، فیلتر، بازکردن، تغییر نام، حذف، پاک‌کردن همه و «ادامه به‌عنوان گفت‌وگوی جدید».
- **تنظیمات**: زبان، تم، ارائه‌دهنده و مدل پیش‌فرض، حالت اتصال (نمایشی/زنده)، مدیریت API Key هر ارائه‌دهنده (نمایش/مخفی، اعتبارسنجی قالب، ذخیره، حذف، تست اتصال)، تنظیمات رابط کاربری (اندازه‌ی فونت ۱۴–۲۰، شفافیت شیشه ۲۰–۱۰۰٪، چگالی، انیمیشن‌ها) و مدیریت داده‌ها (خروجی/ورود JSON و بازنشانی).
- **درباره SmartBox**: معرفی، آمار زنده، ارائه‌دهندگان، پشته‌ی فناوری، پرسش‌های پرتکرار و بررسی به‌روزرسانی.
- **ذخیره‌سازی محلی**: همه‌ی تنظیمات، کلیدها و تاریخچه در `localStorage` مرورگر با کلید `smartbox.state.v1`.
- **PWA**: مانیفست، آیکون‌ها و Service Worker برای اجرای آفلاین در مرورگر.
- **اپلیکیشن اندروید**: پوسته‌ی WebView بدون وابستگی با آیکون تطبیقی، پشتیبانی RTL، کلیپ‌بورد و خروجی پشتیبان مستقیم در `Downloads/SmartBox`.

### 🤖 حالت نمایشی و اتصال واقعی

| | نمایشی (پیش‌فرض) | زنده (Live) |
| --- | --- | --- |
| چه زمانی | تا وقتی کلید ذخیره نشده یا حالت روی «نمایشی» است | کلید ذخیره‌شده **و** حالت اتصال = Live |
| شبکه | هیچ درخواستی ارسال نمی‌شود؛ پاسخ‌ها از `js/services/simulator.js` | درخواست مستقیم از مرورگر/WebView به سرور ارائه‌دهنده |
| خروجی | پاسخ‌های نمایشی با استریم تدریجی | پاسخ واقعی مدل با استریم |

- معماری ارائه‌دهندگان آماده است: `authHeaders`، `buildRequest`، `extractDelta`، `extractText`، `testConnection` و `streamChat` برای هر پنج ارائه‌دهنده پیاده‌سازی شده‌اند.
- جزئیات کامل قرارداد، آدرس endpointها، ساختار درخواست‌ها و روش افزودن ارائه‌دهنده‌ی جدید: **[docs/PROVIDERS.md](docs/PROVIDERS.md)**.
- برای فعال‌کردن اتصال واقعی: **Settings → هوش مصنوعی** → ذخیره‌ی کلید → حالت اتصال را «زنده» کنید.
- کلیدها فقط در `localStorage` همین دستگاه می‌مانند و فقط به خود سرور ارائه‌دهنده فرستاده می‌شوند. چون درخواست‌ها مستقیم از مرورگر می‌روند، بعضی ارائه‌دهنده‌ها ممکن است به‌خاطر CORS درخواست مرورگری را نپذیرند؛ برای محصول عمومی یک واسط سروری (backend) جلوی ارائه‌دهنده بگذارید.

### 🚀 اجرا روی وب

هیچ مرحله‌ی build وجود ندارد. چون پروژه از ES Modules استفاده می‌کند باید با یک سرور محلی سرو شود (بازکردن مستقیم `index.html` با `file://` توسط مرورگر مسدود می‌شود):

```bash
# در پوشه‌ی پروژه
python3 -m http.server 8080
# سپس در مرورگر: http://localhost:8080

# یا با Node
npx serve -l 8080 .
```

بررسی نحوی همه‌ی ماژول‌ها (اختیاری): `npm run check` یا `node scripts/check-syntax.mjs`.

### 📱 نسخه‌ی اندروید (APK)

| | |
| --- | --- |
| فایل | `SmartBox-v0.2.0-debug.apk` — پیوستِ نسخه‌ی [v0.2.0 در Releases](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.2.0) (نسخه‌ی قبلی: [v0.1.0](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.1.0)) |
| نام بسته | `com.smartbox.app` |
| نام نمایشی | SmartBox (آیکون تطبیقی با نشان SmartBox) |
| نسخه | `0.2.0` در تگ و عنوان انتشار (داخل خودِ APK هنوز `versionName 0.1.0` / `versionCode 1` ثبت شده است) |
| حداقل اندروید | **7.0 Nougat (API 24)** و بالاتر |
| Target SDK | 34 (Android 14) |
| حجم | ۷۰۱٬۰۰۸ بایت (حدود **۰٫۷ مگابایت**) |
| امضا | کلید debug اندروید (برای نصب دستی/ sideload مناسب است، نه انتشار در فروشگاه) |
| مجوزها | `INTERNET` (فقط برای اتصال زنده) |
| SHA-256 | `cf4e8e36d4463550f4b117facf9cb58f84975b16193352d10f15eb373990e4e9` |

این بیلد اندروید جعبه‌ابزار داخلی را هم دارد (۱۶ ابزار: دستیار متن، تبدیل تاریخ و سن، عدد به حروف، قسط وام، درصد و تخفیف، اصلاح و شمارش متن، ساخت QR، خواندن QR از تصویر، ماشین‌حساب، تبدیل واحد، تایمر و کرنومتر، رمزساز، یادداشت‌ها، کارها، ابزار شبکه و تاریخچه‌ی ابزارها). سورس وبِ داخل این مخزن همچنان همان نسخه‌ی `0.1.0` است.

**نصب:** فایل APK را روی گوشی کپی کنید و بازش کنید. برنامه کاملاً آفلاین کار می‌کند؛ برای تماس زنده با ارائه‌دهنده‌ها اینترنت لازم است.

> **⚠️ اول نسخه‌ی قبلی را پاک کنید.** قبل از نصب این نسخه، نسخه‌ی قبلی SmartBox را از گوشی پاک کنید (Uninstall) و سپس این نسخه را نصب کنید. اگر این نسخه را روی نسخه‌ی قبلی نصب کنید، ممکن است به‌خاطر تعارض امضا خطا بگیرید.

**اگر موقع نصب خطا یا هشدار دیدید، طبیعی است.** ممکن است پیام‌هایی مثل هشدار Play Protect، «برنامه‌ی ناشناس» یا «App not installed» ببینید. علتش این است که سازنده حساب Google Play Developer ندارد و برنامه در Google Play منتشر نشده؛ بنابراین گوگل این برنامه را در فهرست برنامه‌های شناخته‌شده‌ی خود پیدا نمی‌کند و درباره‌اش هشدار می‌دهد. برای نصب، گزینه‌ی «Install anyway / نصب با وجود هشدار» یا اجازه‌ی «نصب برنامه‌های ناشناس» را انتخاب کنید. این توضیح فقط علت پیام را می‌گوید و به معنای تأیید برنامه از سوی گوگل نیست.

**ساخت از سورس** (بدون Gradle و Android Studio):

```bash
# پیش‌نیاز: JDK 17 و Android SDK با platforms;android-34 و build-tools;34.0.0
export JAVA_HOME=/path/to/jdk17
export ANDROID_HOME=/path/to/android-sdk
bash android/build-apk.sh
# خروجی: android/dist/SmartBox-v0.1.0-debug.apk
```

اسکریپت همان فایل‌های وب را داخل `assets/www` کپی می‌کند، منابع را با `aapt2` می‌سازد، جاوا را با `javac`/`d8` کامپایل می‌کند، با `zipalign` تراز می‌کند و با `apksigner` امضا و بررسی می‌کند. جزئیات بیشتر و روش امضا با کلید انتشار: **[android/README.md](android/README.md)**. یک [ورک‌فلو GitHub Actions](.github/workflows/android.yml) هم برای ساخت خودکار APK در هر تگ وجود دارد.

**آنچه در ساخت بررسی شد:** خروجی `aapt2 dump badging` (بسته، نسخه، minSdk 24، targetSdk 34، برچسب SmartBox)، تأیید امضای v2/v3 با `apksigner verify`، و اجرای موفق فایل‌های همراهِ داخل APK در مرورگر headless (بوت، فونت، پنج صفحه، بدون خطای کنسول). **نصب روی گوشی یا شبیه‌ساز واقعی انجام نشد**، چون محیط ساخت شبیه‌ساز اندروید (KVM) نداشت؛ اگر بعد از نصب نکته‌ای دیدید اطلاع دهید.

### 🗂 ساختار پروژه

```text
smartbox/
├── index.html                    # نقطه‌ی ورود (لینک مانیفست، آیکون‌ها و بارگذاری app.js به‌صورت ماژول)
├── manifest.webmanifest          # مانیفست PWA
├── sw.js                         # Service Worker (کش پوسته‌ی برنامه برای اجرای آفلاین)
├── assets/
│   ├── favicon.svg
│   ├── icons/                    # آیکون‌های PWA (192، 512، maskable، apple-touch)
│   └── fonts/                    # Vazirmatn-Variable.woff2 + OFL.txt
├── css/
│   └── styles.css                # سیستم طراحی: توکن‌ها، سه تم، کامپوننت‌ها، ریسپانسیو، RTL/LTR
├── js/
│   ├── app.js                    # راه‌اندازی، پوسته، مسیریابی hash، میان‌برها، ثبت Service Worker
│   ├── store.js                  # استور قابل‌مشاهده + ذخیره‌سازی در localStorage
│   ├── i18n.js                   # دیکشنری فارسی/انگلیسی، اعداد و تاریخ محلی
│   ├── core/
│   │   ├── utils.js              # ابزارهای DOM، Markdown امن، کلیپ‌بورد/دانلود (با پل بومی اندروید)
│   │   ├── icons.js              # آیکون‌های SVG درون‌خطی
│   │   ├── brand.js              # نشان SmartBox و لوگوی ارائه‌دهندگان
│   │   ├── toast.js              # نوتیفیکیشن‌ها
│   │   └── modal.js              # مودال، تأییدیه، فوکوس‌ترپ
│   ├── providers/
│   │   ├── base.js               # قرارداد مشترک ارائه‌دهنده، ProviderError، خواننده‌ی SSE
│   │   ├── openai-compatible.js  # آداپتور مشترک API سازگار با OpenAI
│   │   ├── openai.js · gemini.js · openrouter.js · groq.js · nvidia.js
│   │   └── registry.js           # فهرست ارائه‌دهندگان و مدل‌ها
│   ├── services/
│   │   └── simulator.js          # موتور پاسخ نمایشی با تأخیر و استریم
│   └── views/
│       ├── chat.js · models.js · history.js · settings.js · about.js
├── docs/
│   ├── PROVIDERS.md              # مستندات لایه‌ی ارائه‌دهنده و APIها
│   └── screenshots/
├── scripts/check-syntax.mjs      # بررسی نحوی همه‌ی ماژول‌ها
├── android/                      # اپلیکیشن اندروید (WebView shell + build-apk.sh) → android/README.md
├── .github/workflows/android.yml # ساخت خودکار APK
├── package.json · CHANGELOG.md · LICENSE · .gitignore
```

### 🔐 داده‌ها و حریم خصوصی

- کلید ذخیره‌سازی: `smartbox.state.v1` در `localStorage` (تنظیمات، کلیدها، گفتگوها، پیش‌نویس).
- هیچ داده‌ای به بیرون فرستاده نمی‌شود؛ هیچ اسکریپت، فونت یا استایل خارجی بارگذاری نمی‌شود.
- در حالت زنده، متن گفتگو و کلید فقط به endpoint خودِ ارائه‌دهنده‌ی انتخاب‌شده ارسال می‌شود.
- خروجی پشتیبان JSON شامل کلیدهای API هم هست؛ فایل پشتیبان را در جای امن نگه دارید.
- ورودی‌ها پیش از رندر پاک‌سازی می‌شوند و Markdown فقط با ساختار محدود و امن (بدون HTML خام) رندر می‌شود.

### ⌨️ میان‌برها

| میان‌بر | عملکرد |
| --- | --- |
| `Alt + N` | گفت‌وگوی جدید |
| `Alt + M` | باز کردن انتخاب‌گر مدل |
| `Enter` | ارسال پیام (در کادر تایپ) |
| `Shift + Enter` | خط جدید |
| `Escape` | بستن منوی موبایل، مودال یا توقف وضعیت باز |

### 🧪 تست و بررسی

- `npm run check` — بررسی نحوی همه‌ی ماژول‌های JS.
- تست دود با مرورگر headless (Chromium/Playwright) روی نسخه‌ی ۰.۱.۰: بارگذاری بدون خطای کنسول و بدون درخواست خارجی، ناوبری بین پنج صفحه، انتخاب مدل و جست‌وجو، ارسال/استریم/توقف/تولید دوباره، کپی، تاریخچه (جست‌وجو، فیلتر، تغییر نام، حذف، پاک‌سازی)، تنظیمات (زبان و RTL/LTR، تم، کلیدها، خروجی/ورودی، بازنشانی)، درباره، نمای موبایل ۳۹۰×۸۴۴ بدون سرریز افقی، حالت آفلاین PWA و شبیه‌سازی پل بومی اندروید.

### 🗺 نقشه‌ی راه

| نسخه | برنامه |
| --- | --- |
| `0.1.0` ✅ | انتشار اولیه: وب‌اپ کامل، PWA، لایه‌ی ارائه‌دهندگان، اپ اندروید |
| `0.2` | پیوست فایل و تصویر در چت · استریم واقعی با تست روی دستگاه‌های بیشتر · امضای انتشار و CI برای APK |
| `0.3` | همگام‌سازی بین دستگاه‌ها · مقایسه‌ی پاسخ چند مدل در یک نما · پوشه‌بندی گفتگوها |
| `1.0` | افزونه‌های محلی، صدا، تم‌های بیشتر و API پایدار افزونه‌ها |

- پیوست فایل و تصویر در چت فعلاً فقط رابط کاربری دارد و با پیام مناسب اعلام می‌کند که «به‌زودی».
- هر دکمه‌ی دیگری که قابلیتش هنوز آماده نیست (مثل بررسی به‌روزرسانی) پیام یا توست مناسب نشان می‌دهد؛ هیچ دکمه‌ی بی‌عملکردی وجود ندارد.

### 📄 مجوز و اعتبارها

- کد SmartBox تحت مجوز [MIT](LICENSE).
- فونت [Vazirmatn](https://github.com/rastikerdar/vazirmatn) اثر صابر راستی‌کردار، تحت مجوز SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- آیکون‌ها و لوگوها: SVG درون‌خطی، طراحی‌شده برای SmartBox.

---

## English

**SmartBox** is a fully client-side web app — no framework, no build step, no external fonts or scripts. Every file in this repository is also what ships inside the Android app.

### ✨ Features

- **Glassmorphic dark UI** with soft background lighting, subtle grid, smooth animations and responsive layouts. Three themes: **Obsidian** (default dark), **Midnight** (darker) and **Daylight** (light).
- **Bilingual** Persian (RTL) and English (LTR); switching language flips direction, typography, spacing and locale-aware digits/dates. Vazirmatn is bundled locally.
- **Chat dashboard** — logo and name, welcome hero with quick-start prompts, conversation area, composer with send/stop, model picker button, conversation history and a New Chat button. Streamed demo replies, stop, safe Markdown, code blocks with copy, message copy, regenerate, `Enter` to send / `Shift+Enter` for a new line, draft persistence.
- **Five providers, 20 models** — OpenAI, Google Gemini, OpenRouter, Groq and NVIDIA, with a searchable model picker grouped by provider and per-provider API-key status.
- **Glass sidebar** — Chat, AI Models, History, Settings, About SmartBox, plus recent chats, the active model and connection status. It becomes an off-canvas drawer on phones.
- **History** — search, filter, open, rename, delete, clear all, continue as a new chat.
- **Settings** — language, theme, default provider/model, connection mode (demo/live), per-provider API keys (show/hide, format validation, save, delete, test connection), interface options (font size 14–20, glass opacity 20–100%, density, animations) and data management (JSON export/import, reset).
- **About SmartBox** — overview, live stats, providers, tech stack, FAQ, update check.
- **Local-first storage** — settings, keys and history live in `localStorage` under `smartbox.state.v1`.
- **PWA** — web manifest, icons and an offline service worker.
- **Android app** — a dependency-free WebView shell with adaptive icon, RTL support, native clipboard and backup export to `Downloads/SmartBox`.

### 🤖 Demo mode and live mode

| | Demo (default) | Live |
| --- | --- | --- |
| When | until a key is saved and connection mode is Live | key saved **and** connection mode = Live |
| Network | none — replies come from `js/services/simulator.js` | direct `fetch` from the browser/WebView to the provider |
| Output | streamed, delayed sample answers | real provider stream |

Every provider implements the same contract — `authHeaders`, `buildRequest`, `extractDelta`, `extractText`, `testConnection`, `streamChat` (see [`js/providers/base.js`](js/providers/base.js)). Full contract, endpoints, request shapes and a guide for adding a provider: **[docs/PROVIDERS.md](docs/PROVIDERS.md)**.

Keys stay in this device's `localStorage` and are only sent to the provider's own endpoint. Requests go straight from the browser, so providers without permissive CORS headers may reject them; for a public deployment put a small backend proxy in front.

### 🚀 Run on the web

No build step. ES modules require an HTTP server (opening `index.html` via `file://` is blocked by browsers):

```bash
python3 -m http.server 8080     # then open http://localhost:8080
# or
npx serve -l 8080 .
```

Syntax-check every module: `npm run check`.

### 📱 Android APK

| | |
| --- | --- |
| File | `SmartBox-v0.2.0-debug.apk` — attached to the [v0.2.0 release](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.2.0) (previous: [v0.1.0](https://github.com/m43040378-hub/SmartBox/releases/tag/v0.1.0)) |
| Package | `com.smartbox.app` |
| Label / icon | SmartBox, adaptive launcher icon |
| Version | `0.2.0` in the release tag and title (the APK itself still reports `versionName 0.1.0` / `versionCode 1`) |
| Minimum Android | **7.0 Nougat (API 24)** |
| Target SDK | 34 (Android 14) |
| Size | 701,008 bytes (≈ **0.7 MB**) |
| Signing | Android debug key (fine for sideloading, not for store publishing) |
| Permissions | `INTERNET` (live API calls only) |
| SHA-256 | `cf4e8e36d4463550f4b117facf9cb58f84975b16193352d10f15eb373990e4e9` |

This Android build also bundles a built-in toolbox (16 tools: AI text helper, date & age converter, number to words, loan payment, percent & discount, text cleanup & count, QR generator, QR from image, calculator, unit converter, timer & stopwatch, password generator, notes, to-do list, network tools and tool history). The web source in this repository is still `0.1.0`.

**Install:** copy the APK to the phone and open it. The app works fully offline; live provider calls need internet.

> **⚠️ Uninstall the previous version first.** Before installing this build, remove the previous SmartBox version from the phone (Uninstall), then install this one. Installing on top of the previous version may fail with a signature conflict.

**If you see an error or warning while installing, that is expected.** You may see messages such as a Play Protect warning, "unknown app", or "App not installed". The reason is that the developer does not have a Google Play Developer account and the app is not published on Google Play, so Google cannot find this app in its list of known apps and warns about it. To install, choose "Install anyway" or allow "Install unknown apps". This note only explains the message; it does not mean the app has been reviewed or approved by Google.

**Build from source** (no Gradle, no Android Studio):

```bash
# Requires JDK 17 and an Android SDK with platforms;android-34 + build-tools;34.0.0
export JAVA_HOME=/path/to/jdk17
export ANDROID_HOME=/path/to/android-sdk
bash android/build-apk.sh
# → android/dist/SmartBox-v0.1.0-debug.apk
```

The script syncs the web app into `assets/www`, compiles resources with `aapt2`, compiles Java with `javac`/`d8`, aligns with `zipalign` and signs + verifies with `apksigner`. More details and release signing: **[android/README.md](android/README.md)**. A [GitHub Actions workflow](.github/workflows/android.yml) builds the APK on every tag.

**What was verified:** `aapt2 dump badging` output (package, version, minSdk 24, targetSdk 34, label SmartBox), `apksigner verify` (v2 + v3 schemes), and the bundled `assets/www` served and smoke-tested in headless Chromium (boot, fonts, five views, zero console errors). **Not installed on a physical device or emulator** — the build sandbox has no hardware virtualization (KVM).

### 🗂 Project structure

See the annotated tree in the [Persian section](#-ساختار-پروژه) above — it is language-neutral code. In short: `index.html` + `manifest.webmanifest` + `sw.js` at the root, styles in `css/`, 22 ES modules in `js/` (`core/`, `providers/`, `services/`, `views/`), docs in `docs/`, and the Android shell in `android/`.

### 🔐 Privacy

- Single storage key `smartbox.state.v1` in `localStorage`; no telemetry, no external requests, no CDNs.
- Live mode sends the conversation and the key only to the selected provider's endpoint.
- JSON backups include API keys — keep them safe.
- All rendered content is escaped; Markdown is limited to a safe subset with no raw HTML.

### ⌨️ Shortcuts

`Alt + N` new chat · `Alt + M` model picker · `Enter` send · `Shift + Enter` new line · `Esc` close drawer/modal or stop the busy state.

### 🗺 Roadmap

| Version | Plan |
| --- | --- |
| `0.1.0` ✅ | First release: full web app, PWA, provider layer, Android app |
| `0.2` | File and image attachments in chat · live-stream hardening and testing on more devices · release signing and APK CI |
| `0.3` | Cross-device sync · side-by-side multi-model comparison · chat folders |
| `1.0` | Local extensions, voice, more themes, stable extension API |

Buttons for features that are not implemented yet (attachments, update check) always show a clear toast or message — no dead controls.

### 📄 License & credits

- SmartBox code: [MIT](LICENSE).
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- Icons and logos: inline SVG, designed for SmartBox.

---

ساخته‌شده با ❤️ برای فارسی‌زبان‌ها — **SmartBox**، یک جعبه برای همه‌ی مدل‌ها.
