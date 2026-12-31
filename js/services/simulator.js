/**
 * SmartBox — built-in demo engine.
 * Produces deterministic, useful sample answers with a realistic "thinking" pause
 * and word-by-word streaming. Zero network requests; used until a provider key is saved
 * and live mode is switched on.
 */
import { delay } from '../providers/base.js';
import { stripMarkdown } from '../core/utils.js';

const PERSIAN_RE = /[\u0600-\u06FF]/;

function cleanSummary(prompt) {
  return stripMarkdown(prompt)
    .replace(/[`*_#>\[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72);
}

function faCode(prompt) {
  if (/پایتون|python/i.test(prompt)) {
    return [
      'حتماً! این یک نسخه‌ی تمیز و خوانا با پایتون است:',
      '',
      '```python',
      'def sort_numbers(values):',
      '    """Return a new list sorted in ascending order."""',
      '    return sorted(values)',
      '',
      'scores = [42, 7, 19, 3]',
      'print(sort_numbers(scores))  # [3, 7, 19, 42]',
      '```',
      '',
      '**چطور کار می‌کند؟**',
      '- تابع `sorted()` یک لیست تازه برمی‌گرداند و لیست اصلی را تغییر نمی‌دهد.',
      '- برای ترتیب نزولی کافی است `reverse=True` را اضافه کنی.',
      '- برای مرتب‌سازی با معیار دلخواه، از پارامتر `key` استفاده کن؛ مثلاً `key=len`.',
      '',
      'اگر نوع داده یا شرط مرتب‌سازی خاصی داری، بگو تا نسخه‌ی دقیق‌تر را بنویسم.'
    ].join('\n');
  }
  return [
    'حتماً! این یک تابع سریع و امن برای مرتب‌سازی صعودی آرایه است:',
    '',
    '```js',
    'function sortNumbers(values) {',
    '  return [...values].sort((a, b) => a - b);',
    '}',
    '',
    'const scores = [42, 7, 19, 3];',
    'console.log(sortNumbers(scores)); // [3, 7, 19, 42]',
    '```',
    '',
    '**چطور کار می‌کند؟**',
    '- `[...values]` یک کپی از آرایه می‌سازد تا آرایه‌ی اصلی تغییر نکند.',
    '- مقایسه‌گر `(a, b) => a - b` مرتب‌سازی عددی را تضمین می‌کند؛ مرتب‌سازی پیش‌فرض جاوااسکریپت رشته‌ای است.',
    '- الگوریتم پایدار است، پس ترتیب عناصر مساوی حفظ می‌شود.',
    '',
    'اگر بخواهی می‌توانم نسخه‌ی TypeScript یا تابعی برای مرتب‌سازی آرایه‌ای از شیءها هم بنویسم.'
  ].join('\n');
}

function faWriting() {
  return [
    '**موضوع:** درخواست هماهنگی برای یک جلسه‌ی کوتاه',
    '',
    'سلام [نام مخاطب]،',
    '',
    'امیدوارم حالت خوب باشد. برای هم‌فکری درباره‌ی [موضوع جلسه]، پیشنهاد می‌کنم یک جلسه‌ی ۳۰ دقیقه‌ای داشته باشیم. من روز [روز پیشنهادی] ساعت [ساعت] یا [روز جایگزین] ساعت [ساعت] در دسترسم.',
    '',
    'اگر این زمان‌ها مناسب نیست، لطفاً زمان دلخواهت را بفرست تا هماهنگ کنم. از وقتی که می‌گذاری ممنونم.',
    '',
    'با احترام،',
    '[نام شما]'
  ].join('\n');
}

function faPlanning() {
  return [
    '**برنامه‌ی یک روز کاری متمرکز**',
    '',
    '- **۰۷:۳۰–۰۸:۰۰ | شروع آرام:** بیدار شدن، نور طبیعی و یک صبحانه‌ی سبک؛ بدون گوشی.',
    '- **۰۸:۰۰–۰۸:۱۵ | نقشه‌ی روز:** سه اولویت اصلی را در یک فهرست کوتاه بنویس.',
    '- **۰۸:۱۵–۱۰:۰۰ | بلوک تمرکز ۱:** مهم‌ترین کار روز؛ اعلان‌ها را خاموش کن.',
    '- **۱۰:۰۰–۱۰:۱۵ | استراحت کوتاه:** کشش بدن و یک لیوان آب.',
    '- **۱۰:۱۵–۱۲:۰۰ | بلوک تمرکز ۲:** کارهای عمیق یا یادگیری.',
    '- **۱۲:۰۰–۱۳:۰۰ | ناهار و پیاده‌روی:** کمی دور شدن از میز.',
    '- **۱۳:۰۰–۱۵:۰۰ | جلسات و هماهنگی:** ایمیل‌ها و پیام‌ها را در همین بازه جمع کن.',
    '- **۱۵:۰۰–۱۶:۳۰ | بلوک تمرکز ۳:** کارهای باقی‌مانده‌ی اولویت‌دار.',
    '- **۱۶:۳۰–۱۷:۰۰ | جمع‌بندی:** چه چیزی انجام شد؟ سه اولویت فردا چیست؟',
    '',
    '**قاعده‌ی طلایی:** بین بلوک‌های تمرکز حداقل ۱۵ دقیقه فاصله بگذار و از انجام هم‌زمان چند کار پرهیز کن.'
  ].join('\n');
}

function faIdeas() {
  return [
    '**سه ایده‌ی عملی که می‌توانی همین آخر هفته شروع کنی:**',
    '',
    '1. **دستیار هزینه‌های شخصی** — اپ کوچکی که خرج‌ها را دسته‌بندی می‌کند و پایان هر ماه یک گزارش تصویری روشن می‌سازد.',
    '2. **جعبه‌ابزار متن‌باز** — مجموعه‌ای از ابزارهای کوچک برای توسعه‌دهنده‌ها؛ مثل تبدیل فرمت داده، بررسی JSON و تولید داده‌ی نمونه.',
    '3. **رهگیر عادت‌های روزانه** — صفحه‌ای مینیمال برای ثبت عادت‌ها با نمودار پیشرفت هفتگی و یادآور ملایم.',
    '',
    '**پیشنهاد من:** با ایده‌ی دوم شروع کن؛ چون بخش‌هایش مستقل‌اند، هر هفته می‌توانی یک ابزار تازه اضافه کنی و سریع نتیجه‌ی قابل ارائه ببینی.',
    '',
    'اگر بگویی با چه زبان یا پلتفرمی راحت‌تری، نقشه‌ی پیاده‌سازی نسخه‌ی اول را هم برایت می‌نویسم.'
  ].join('\n');
}

function faAbout() {
  return [
    '**SmartBox** یک فضای کاری سبک و ماژولار برای دسترسی به مدل‌های هوش مصنوعی است.',
    '',
    '- **ساختار ارائه‌دهنده:** OpenAI، Google Gemini، OpenRouter، Groq و NVIDIA هر کدام یک آداپتور جداگانه با اینترفیس مشترک دارند.',
    '- **حالت آزمایشی:** تا وقتی کلید API ثبت نشود یا اتصال زنده خاموش باشد، پاسخ‌ها با موتور شبیه‌ساز داخلی تولید می‌شوند.',
    '- **حریم خصوصی:** تنظیمات، کلیدها و تاریخچه فقط در LocalStorage همین مرورگر می‌مانند.',
    '- **ظاهر:** تم تیره، افکت شیشه‌ای و چیدمان دوزبانه‌ی راست‌به‌چپ و چپ‌به‌راست.',
    '',
    'برای فعال‌سازی پاسخ‌های واقعی به **تنظیمات ← اتصال هوش مصنوعی** برو، کلید ارائه‌دهنده را ذخیره کن و اتصال زنده را روشن کن.'
  ].join('\n');
}

function faGreeting() {
  return [
    'سلام! خوش آمدی به **SmartBox**. اینجا می‌توانی با مدل‌های مختلف هوش مصنوعی گفت‌وگو کنی، پاسخ‌ها را مقایسه کنی و ایده‌هایت را سریع‌تر جلو ببری.',
    '',
    'این پاسخ در **حالت آزمایشی** تولید شده است؛ برای دریافت پاسخ واقعی، در تنظیمات کلید API ارائه‌دهنده را ثبت کن و اتصال زنده را روشن کن. چه چیزی امروز در ذهن داری؟'
  ].join('\n');
}

function faFallback(prompt) {
  const summary = cleanSummary(prompt) || 'پیام شما';
  return [
    `درخواستت را بررسی کردم: «${summary}»`,
    '',
    '**نکته‌های کلیدی**',
    '- برای رسیدن به بهترین نتیجه، هدف و مخاطب پاسخ را دقیق‌تر مشخص کن.',
    '- می‌توانم پاسخ را کوتاه‌تر، رسمی‌تر یا کاربردی‌تر بازنویسی کنم.',
    '- اگر اطلاعات بیشتری بدهی، خروجی را مرحله‌به‌مرحله با هم جلو می‌بریم.',
    '',
    '**پیشنهاد بعدی:** بگو خروجی را در قالب فهرست، جدول یا متن روان می‌خواهی تا همان شکل تحویلت بدهم.',
    '',
    '_این پاسخ توسط موتور آزمایشی SmartBox تولید شده است._'
  ].join('\n');
}

function enCode(prompt) {
  if (/python/i.test(prompt)) {
    return [
      'Sure — here’s a clean, readable Python version:',
      '',
      '```python',
      'def sort_numbers(values):',
      '    """Return a new list sorted in ascending order."""',
      '    return sorted(values)',
      '',
      'scores = [42, 7, 19, 3]',
      'print(sort_numbers(scores))  # [3, 7, 19, 42]',
      '```',
      '',
      '**How it works**',
      '- `sorted()` returns a new list and leaves the original untouched.',
      '- Add `reverse=True` for descending order.',
      '- Pass `key` to sort by a custom rule, for example `key=len`.',
      '',
      'Tell me your data shape or sorting rule and I’ll tailor it further.'
    ].join('\n');
  }
  return [
    'Sure — here’s a fast, safe function to sort an array in ascending order:',
    '',
    '```js',
    'function sortNumbers(values) {',
    '  return [...values].sort((a, b) => a - b);',
    '}',
    '',
    'const scores = [42, 7, 19, 3];',
    'console.log(sortNumbers(scores)); // [3, 7, 19, 42]',
    '```',
    '',
    '**How it works**',
    '- `[...values]` copies the array so the original stays untouched.',
    '- The comparator `(a, b) => a - b` guarantees numeric order; JavaScript’s default sort compares strings.',
    '- The sort is stable, so equal items keep their relative order.',
    '',
    'Want a TypeScript version or one that sorts an array of objects by a key?'
  ].join('\n');
}

function enWriting() {
  return [
    '**Subject:** Quick 30-minute alignment chat',
    '',
    'Hi [Name],',
    '',
    'I hope you’re having a good week. I’d love to sync on [topic] and align on the next steps. Would a 30-minute call work for you on [day] at [time], or [alternative day] at [alternative time]?',
    '',
    'If neither works, feel free to share a time that suits you and I’ll make it happen. Thanks for your time.',
    '',
    'Best regards,',
    '[Your Name]'
  ].join('\n');
}

function enPlanning() {
  return [
    '**A focused workday plan**',
    '',
    '- **07:30–08:00 | Gentle start:** wake up, get natural light and a light breakfast — no phone.',
    '- **08:00–08:15 | Map the day:** write down your three most important outcomes.',
    '- **08:15–10:00 | Focus block 1:** the single most important task; notifications off.',
    '- **10:00–10:15 | Short break:** stretch and drink some water.',
    '- **10:15–12:00 | Focus block 2:** deep work or learning.',
    '- **12:00–13:00 | Lunch & walk:** step away from the desk.',
    '- **13:00–15:00 | Meetings & coordination:** batch emails and messages here.',
    '- **15:00–16:30 | Focus block 3:** remaining priority work.',
    '- **16:30–17:00 | Wrap-up:** what shipped? What are tomorrow’s top three?',
    '',
    '**Golden rule:** leave at least 15 minutes between focus blocks and avoid multitasking.'
  ].join('\n');
}

function enIdeas() {
  return [
    '**Three practical ideas you could start this weekend:**',
    '',
    '1. **Personal expense assistant** — a small app that categorizes spending and builds a clear visual report at the end of each month.',
    '2. **Open-source toolbox** — a growing set of tiny developer utilities such as data format conversion, JSON checks and sample-data generators.',
    '3. **Daily habit tracker** — a minimalist page for logging habits with a weekly progress chart and gentle reminders.',
    '',
    '**My pick:** start with the toolbox. Each tool ships independently, so you can add one every week and show progress quickly.',
    '',
    'Tell me which language or platform you’re most comfortable with and I’ll outline the first version.'
  ].join('\n');
}

function enAbout() {
  return [
    '**SmartBox** is a lightweight, modular workspace for working with AI models in one place.',
    '',
    '- **Provider structure:** OpenAI, Google Gemini, OpenRouter, Groq and NVIDIA each have a dedicated adapter behind one shared interface.',
    '- **Demo mode:** until an API key is saved (and live mode is on), replies come from the built-in simulator.',
    '- **Privacy:** settings, keys and history stay in this browser’s LocalStorage.',
    '- **Design:** dark glassmorphism with a fully bilingual RTL / LTR layout.',
    '',
    'To enable real answers, open **Settings → AI Connection**, save a provider key and switch on live mode.'
  ].join('\n');
}

function enGreeting() {
  return [
    'Hi! Welcome to **SmartBox** — your unified space to chat with different AI models, compare answers and move ideas forward faster.',
    '',
    'This reply comes from **demo mode**. For real answers, save your provider’s API key in Settings and switch live mode on. What’s on your mind today?'
  ].join('\n');
}

function enFallback(prompt) {
  const summary = cleanSummary(prompt) || 'your message';
  return [
    `I’ve looked at your request: “${summary}”`,
    '',
    '**Key takeaways**',
    '- Sharpen the goal and audience to get a more useful answer.',
    '- I can rewrite the reply to be shorter, more formal or more practical.',
    '- Share a bit more context and we’ll work through it step by step.',
    '',
    '**Next step:** tell me whether you want a list, a table or flowing prose and I’ll shape the answer that way.',
    '',
    '_This reply was generated by the SmartBox demo engine._'
  ].join('\n');
}

const CATEGORIES = [
  {
    id: 'code',
    test: /(^|\s)(کد|کدنویسی|جاوااسکریپت|جاوا\s*اسکریپت|پایتون|تابع|دیباگ|الگوریتم|کلاس)(\s|$)|javascript|typescript|python|\bcode\b|\bfunction\b|debug|regex|\bhtml\b|\bcss\b|\bsql\b|react|typescript/i
  },
  {
    id: 'writing',
    test: /ایمیل|نامه|مقاله|کپشن|نگارش|بنویس|\bemail\b|\bletter\b|\bwrite\b|\barticle\b|\bcopy\b|\bessay\b|\bpost\b/i
  },
  {
    id: 'planning',
    test: /برنامه\s*(ی|ریزی|روزانه)?|برنامه‌ریزی|زمان‌بندی|روز کاری|روزانه|عادت|\bschedule\b|\broutine\b|\bplan\b|productiv|time.?manage/i
  },
  {
    id: 'ideas',
    test: /ایده|پروژه|پیشنهاد|خلاق|ایده‌پردازی|\bideas?\b|\bprojects?\b|brainstorm|suggest/i
  },
  {
    id: 'about',
    test: /smartbox|اسمارت\s*باکس|هوش مصنوعی|ارائه‌دهنده|کلید\s*api|\bapi\s*key\b|\bproviders?\b|\bmodels\b/i
  }
];

function classify(prompt) {
  for (const category of CATEGORIES) {
    if (category.test.test(prompt)) return category.id;
  }
  if (/سلام|درود|سلام علیکم|وقت بخیر|خوبی|چطوری|\bhi\b|\bhello\b|\bhey\b|good (morning|evening)/i.test(prompt)) {
    return 'greeting';
  }
  return 'fallback';
}

/** Build the full demo answer text for a prompt. */
export function composeDemoReply(prompt, language) {
  const isFa = language ? language === 'fa' : PERSIAN_RE.test(String(prompt || ''));
  const category = classify(String(prompt || ''));
  if (isFa) {
    switch (category) {
      case 'code': return faCode(prompt);
      case 'writing': return faWriting();
      case 'planning': return faPlanning();
      case 'ideas': return faIdeas();
      case 'about': return faAbout();
      case 'greeting': return faGreeting();
      default: return faFallback(prompt);
    }
  }
  switch (category) {
    case 'code': return enCode(prompt);
    case 'writing': return enWriting();
    case 'planning': return enPlanning();
    case 'ideas': return enIdeas();
    case 'about': return enAbout();
    case 'greeting': return enGreeting();
    default: return enFallback(prompt);
  }
}

/** Simulates network-free streaming with natural pacing and abort support. */
export async function streamSimulated({ prompt, language, signal, onPhase, onDelta }) {
  const full = composeDemoReply(prompt, language);
  onPhase?.('thinking');
  await delay(520 + Math.random() * 280, signal);
  onPhase?.('streaming');

  const tokens = full.match(/\S+\s*/g) || [full];
  for (const token of tokens) {
    const pause = /\n\s*\n/.test(token) ? 70 : token.startsWith('```') ? 45 : 13 + Math.random() * 12;
    await delay(pause, signal);
    onDelta?.(token);
  }
  return full;
}
