/**
 * SmartBox — bilingual dictionary (Persian / English) and locale helpers.
 * Every entry is [Persian, English]; direction switches automatically with the language.
 */
const DICT = {
  // ── Brand & navigation ────────────────────────────────────────────────
  'app.name': ['SmartBox', 'SmartBox'],
  'app.tagline': ['جعبه‌ی هوش مصنوعی شما', 'Your AI toolbox'],
  'nav.workspace': ['فضای کاری', 'Workspace'],
  'nav.chat': ['گفت‌وگو', 'Chat'],
  'nav.models': ['مدل‌های هوش مصنوعی', 'AI Models'],
  'nav.history': ['تاریخچه', 'History'],
  'nav.settings': ['تنظیمات', 'Settings'],
  'nav.about': ['درباره SmartBox', 'About SmartBox'],
  'nav.sidebarLabel': ['منوی اصلی', 'Main navigation'],
  'nav.closeMenu': ['بستن منو', 'Close menu'],

  // ── Common ────────────────────────────────────────────────────────────
  'common.save': ['ذخیره', 'Save'],
  'common.saved': ['ذخیره شد', 'Saved'],
  'common.cancel': ['انصراف', 'Cancel'],
  'common.confirm': ['تأیید', 'Confirm'],
  'common.delete': ['حذف', 'Delete'],
  'common.remove': ['حذف', 'Remove'],
  'common.edit': ['ویرایش', 'Edit'],
  'common.close': ['بستن', 'Close'],
  'common.copy': ['کپی', 'Copy'],
  'common.copied': ['کپی شد', 'Copied'],
  'common.copyCode': ['کپی کد', 'Copy code'],
  'common.search': ['جستجو', 'Search'],
  'common.all': ['همه', 'All'],
  'common.open': ['باز کردن', 'Open'],
  'common.rename': ['تغییر نام', 'Rename'],
  'common.clear': ['پاک کردن', 'Clear'],
  'common.loading': ['در حال بارگذاری…', 'Loading…'],
  'common.back': ['بازگشت', 'Back'],
  'common.done': ['انجام شد', 'Done'],
  'common.error': ['خطا', 'Error'],
  'common.retry': ['تلاش دوباره', 'Try again'],
  'common.demo': ['حالت آزمایشی', 'Demo mode'],
  'common.live': ['اتصال زنده', 'Live connection'],
  'common.demoShort': ['آزمایشی', 'Demo'],
  'common.liveShort': ['زنده', 'Live'],
  'common.ready': ['آماده اتصال', 'Ready to connect'],
  'common.liveOff': ['زنده خاموش', 'Live off'],
  'common.soon': ['به‌زودی', 'Soon'],
  'common.optional': ['اختیاری', 'Optional'],
  'common.more': ['بیشتر', 'More'],
  'common.copyFailed': ['کپی کردن ممکن نشد.', 'Could not copy to clipboard.'],

  'time.justNow': ['همین حالا', 'Just now'],

  // ── Top bar & sidebar ─────────────────────────────────────────────────
  'topbar.openMenu': ['باز کردن منو', 'Open menu'],
  'topbar.switchLang': ['EN', 'فا'],
  'topbar.switchLangTitle': ['Switch to English', 'تغییر به فارسی'],
  'topbar.themeTitle': ['تغییر تم (فعلی: {theme})', 'Change theme (current: {theme})'],
  'topbar.chatSub': ['دستیار هوشمند شما', 'Your intelligent assistant'],
  'topbar.modelsSub': ['ارائه‌دهندگان و مدل‌ها', 'Providers and models'],
  'topbar.historySub': ['همه گفتگوهای شما', 'All your conversations'],
  'topbar.settingsSub': ['شخصی‌سازی SmartBox', 'Personalize SmartBox'],
  'topbar.aboutSub': ['درباره محصول', 'About the product'],

  'sidebar.newChat': ['گفتگوی جدید', 'New chat'],
  'sidebar.recent': ['گفتگوهای اخیر', 'Recent chats'],
  'sidebar.noRecent': ['هنوز گفتگویی ندارید. اولین گفتگو را شروع کنید!', 'No conversations yet. Start your first chat!'],
  'sidebar.viewAll': ['مشاهده همه', 'View all'],
  'sidebar.activeModel': ['مدل فعال', 'Active model'],
  'sidebar.statusDemo': ['حالت آزمایشی فعال است', 'Demo mode is active'],
  'sidebar.statusLive': ['اتصال زنده برقرار است', 'Live connection is on'],
  'sidebar.statusKeyDemo': ['کلید ثبت شده · اتصال زنده خاموش', 'Key saved · live mode is off'],
  'sidebar.version': ['نسخه {version}', 'Version {version}'],
  'sidebar.switchModel': ['تغییر مدل', 'Switch model'],

  // ── Chat & composer ───────────────────────────────────────────────────
  'chat.greeting': ['سلام محمد،', 'Hello Mohammad,'],
  'chat.welcomeAccent': ['امروز چه چیزی می‌سازیم؟', 'What shall we build today?'],
  'chat.welcomeSubtitle': ['من SmartBox هستم؛ فضای یکپارچه‌ی تو برای گفت‌وگو با بهترین مدل‌های هوش مصنوعی. یک ایده، سؤال یا کد را شروع کن.', 'I’m SmartBox — your unified space to talk with the best AI models. Start with an idea, a question, or a piece of code.'],
  'chat.welcomeBadge': ['{providers} ارائه‌دهنده · {models} مدل · آماده‌ی اتصال', '{providers} providers · {models} models · ready to connect'],
  'chat.suggestionsTitle': ['از کجا شروع کنیم؟', 'Where should we start?'],
  'chat.suggestion.ideas.title': ['ایده‌پردازی پروژه', 'Brainstorm a project'],
  'chat.suggestion.ideas.desc': ['چند ایده‌ی تازه و کاربردی برای شروع', 'A few fresh, practical ideas to start'],
  'chat.suggestion.ideas.prompt': ['برای یک پروژه شخصی چند ایده جذاب و کاربردی پیشنهاد بده.', 'Suggest a few attractive, practical ideas for a personal project.'],
  'chat.suggestion.code.title': ['بازبینی و نوشتن کد', 'Write & review code'],
  'chat.suggestion.code.desc': ['یک تابع جاوااسکریپت با توضیح ساده', 'A JavaScript function, clearly explained'],
  'chat.suggestion.code.prompt': ['یک تابع JavaScript برای مرتب‌سازی آرایه بنویس و عملکردش را توضیح بده.', 'Write a JavaScript function to sort an array and explain how it works.'],
  'chat.suggestion.write.title': ['نگارش حرفه‌ای', 'Polish your writing'],
  'chat.suggestion.write.desc': ['یک ایمیل رسمی و کوتاه برای هماهنگی', 'A short, professional meeting email'],
  'chat.suggestion.write.prompt': ['یک ایمیل کوتاه و حرفه‌ای برای درخواست جلسه هماهنگی بنویس.', 'Write a short, professional email requesting a coordination meeting.'],
  'chat.suggestion.plan.title': ['برنامه‌ریزی روزانه', 'Plan your day'],
  'chat.suggestion.plan.desc': ['یک روز کاری منظم و پربازده', 'A focused, well-structured workday'],
  'chat.suggestion.plan.prompt': ['یک برنامه منظم برای یک روز کاری پربازده پیشنهاد بده.', 'Suggest a structured plan for a productive workday.'],
  'chat.compatible': ['سازگار با', 'Works with'],
  'chat.composerPlaceholder': ['پیام خود را بنویسید…', 'Write a message…'],
  'chat.send': ['ارسال پیام', 'Send message'],
  'chat.stop': ['توقف تولید پاسخ', 'Stop generating'],
  'chat.composerHint': ['Enter برای ارسال · Shift + Enter برای خط جدید', 'Enter to send · Shift + Enter for a new line'],
  'chat.attach': ['پیوست فایل', 'Attach file'],
  'chat.attachSoon': ['پیوست فایل هنوز آماده نیست و به‌زودی اضافه می‌شود.', 'File attachments aren’t ready yet and are coming soon.'],
  'chat.demoNote': ['حالت آزمایشی — پاسخ‌ها شبیه‌سازی می‌شوند', 'Demo mode — responses are simulated'],
  'chat.liveNote': ['متصل به {provider}', 'Connected to {provider}'],
  'chat.keyDemoNote': ['کلید ثبت شده — برای پاسخ واقعی، اتصال زنده را در تنظیمات روشن کنید', 'Key saved — turn on live mode in Settings for real responses'],
  'chat.thinking': ['در حال فکر کردن…', 'Thinking…'],
  'chat.you': ['شما', 'You'],
  'chat.assistant': ['SmartBox', 'SmartBox'],
  'chat.simulated': ['پاسخ آزمایشی', 'Simulated reply'],
  'chat.stoppedBadge': ['متوقف شد', 'Stopped'],
  'chat.keySavedDemo': ['کلید ذخیره‌شده · آزمایشی', 'Key saved · demo'],
  'chat.threadLabel': ['گفتگوی جاری', 'Current conversation'],
  'chat.liveBadge': ['پاسخ زنده', 'Live reply'],
  'chat.copyMessage': ['کپی پاسخ', 'Copy reply'],
  'chat.copiedToast': ['پاسخ در کلیپ‌بورد کپی شد.', 'Reply copied to clipboard.'],
  'chat.regenerate': ['تولید دوباره پاسخ', 'Regenerate reply'],
  'chat.stopped': ['تولید پاسخ متوقف شد.', 'Response generation stopped.'],
  'chat.errorTitle': ['دریافت پاسخ ممکن نشد', 'Couldn’t get a response'],
  'chat.errorNetwork': ['ارتباط با ارائه‌دهنده برقرار نشد. اتصال اینترنت، آدرس Endpoint و تنظیمات CORS را بررسی کنید.', 'Could not reach the provider. Check your internet connection, the endpoint, and CORS settings.'],
  'chat.errorApi': ['ارائه‌دهنده با خطا پاسخ داد: {message}', 'The provider returned an error: {message}'],
  'chat.errorEmpty': ['پاسخی از ارائه‌دهنده دریافت نشد.', 'The provider returned an empty response.'],
  'chat.errorGeneric': ['مشکلی پیش آمد. لطفاً دوباره تلاش کنید.', 'Something went wrong. Please try again.'],
  'chat.regenerateToast': ['پاسخ قبلی کنار گذاشته شد؛ پاسخ تازه در حال تولید است.', 'Previous reply discarded; generating a fresh one.'],
  'chat.modelChanged': ['مدل به {model} تغییر کرد.', 'Model changed to {model}.'], 

  // ── Model picker ──────────────────────────────────────────────────────
  'picker.title': ['انتخاب مدل هوش مصنوعی', 'Choose an AI model'],
  'picker.subtitle': ['مدل مناسب این گفتگو را انتخاب کنید. تغییر مدل فقط روی پیام‌های بعدی اثر می‌گذارد.', 'Pick a model for this chat. Changing it only affects your next messages.'],
  'picker.search': ['جستجوی مدل یا ارائه‌دهنده…', 'Search models or providers…'],
  'picker.noResults': ['مدلی با این مشخصات پیدا نشد.', 'No models match your search.'],
  'picker.current': ['انتخاب فعلی', 'Current'],
  'picker.demoHint': ['بدون کلید API، پاسخ‌ها شبیه‌سازی می‌شوند.', 'Without an API key, replies are simulated.'],
  'picker.manageKeys': ['مدیریت کلیدهای API', 'Manage API keys'],
  'picker.keyMissing': ['کلید ثبت نشده', 'No API key'],
  'picker.keySaved': ['کلید آماده است', 'API key saved'],
  'picker.liveOff': ['کلید ثبت شده · زنده خاموش', 'Key saved · live off'],
  'picker.selectedToast': ['مدل به {model} تغییر کرد.', 'Model switched to {model}.'],

  // ── AI models view ────────────────────────────────────────────────────
  'models.title': ['مدل‌های هوش مصنوعی', 'AI Models'],
  'models.subtitle': ['ارائه‌دهندگان و مدل‌های آماده در SmartBox را کاوش و مدیریت کنید. همه از یک لایه‌ی مشترک استفاده می‌کنند.', 'Explore and manage the providers and models available in SmartBox — all behind one shared provider layer.'],
  'models.statProviders': ['ارائه‌دهنده', 'Providers'],
  'models.statModels': ['مدل هوش مصنوعی', 'AI models'],
  'models.statKeys': ['کلید ثبت‌شده', 'Keys saved'],
  'models.statMode': ['حالت اجرا', 'Runtime mode'],
  'models.filterAll': ['همه', 'All'],
  'models.filterKey': ['کلید ثبت‌شده', 'Key saved'],
  'models.filterNoKey': ['بدون کلید', 'No key'],
  'models.defaultBadge': ['پیش‌فرض', 'Default'],
  'models.setDefault': ['انتخاب به‌عنوان پیش‌فرض', 'Set as default'],
  'models.useModel': ['گفتگو با این ارائه‌دهنده', 'Chat with this provider'],
  'models.manageKey': ['مدیریت کلید', 'Manage key'],
  'models.endpoint': ['نقطه‌ی اتصال', 'Endpoint'],
  'models.modelsHeading': ['مدل‌ها', 'Models'],
  'models.defaultToast': ['{provider} به‌عنوان ارائه‌دهنده‌ی پیش‌فرض انتخاب شد.', '{provider} is now your default provider.'],
  'models.chatToast': ['گفتگو با {model} آماده است.', 'Chat with {model} is ready.'],
  'models.emptyFilter': ['ارائه‌دهنده‌ای با این فیلتر پیدا نشد.', 'No providers match this filter.'],
  'models.archTitle': ['یک لایه، همه‌ی ارائه‌دهندگان', 'One layer, every provider'],
  'models.archDesc': ['هر ارائه‌دهنده یک آداپتور جداگانه با اینترفیس مشترک است: ساخت درخواست، پردازش جریان پاسخ و مدیریت خطا. افزودن ارائه‌دهنده‌ی جدید فقط یک فایل تازه در پوشه‌ی providers است.', 'Every provider is its own adapter behind a shared interface: request building, streaming response handling and error management. Adding a new provider is just a new file in the providers folder.'],
  'models.arch1Title': ['ساخت درخواست', 'Build request'],
  'models.arch1Text': ['هر آداپتور درخواست را به قالب اختصاصی خودش تبدیل می‌کند.', 'Each adapter maps messages to its own API format.'],
  'models.arch2Title': ['جریان پاسخ', 'Stream reply'],
  'models.arch2Text': ['پاسخ‌ها به‌صورت تکه‌تکه و با قابلیت توقف دریافت می‌شوند.', 'Replies stream token by token and can be stopped anytime.'],
  'models.arch3Title': ['حالت آزمایشی', 'Demo fallback'],
  'models.arch3Text': ['تا وقتی کلید ثبت نشود، شبیه‌ساز داخلی بدون هیچ هزینه‌ای پاسخ می‌دهد.', 'Until a key is saved, the built-in simulator replies at no cost.'],
  'models.roadmapTitle': ['در نقشه‌ی راه', 'On the roadmap'],
  'models.roadmap1': ['پیوست فایل و تصویر', 'File & image attachments'],
  'models.roadmap2': ['همگام‌سازی ابری گفتگوها', 'Cloud chat sync'],
  'models.roadmap3': ['ورودی صوتی', 'Voice input'],
  'models.roadmapNote': ['این بخش‌ها هنوز فعال نیستند؛ رابط کاربری آن‌ها در نسخه‌های بعدی اضافه می‌شود.', 'These features are not active yet; their interfaces will arrive in upcoming versions.'],

  // ── Provider tags ─────────────────────────────────────────────────────
  'tag.fast': ['سریع', 'Fast'],
  'tag.smart': ['هوشمند', 'Smart'],
  'tag.coding': ['کدنویسی', 'Coding'],
  'tag.reasoning': ['استدلالی', 'Reasoning'],
  'tag.longContext': ['زمینه‌ی طولانی', 'Long context'],
  'tag.balanced': ['متعادل', 'Balanced'],
  'tag.vision': ['چندوجهی', 'Multimodal'],
  'tag.auto': ['انتخاب خودکار', 'Auto routing'],
  'tag.open': ['باز', 'Open'],
  'tag.lightweight': ['سبک', 'Lightweight'],
  'tag.efficient': ['بهینه', 'Efficient'],

  // ── History view ──────────────────────────────────────────────────────
  'history.title': ['تاریخچه گفتگوها', 'Chat History'],
  'history.subtitle': ['همه‌ی گفتگوهای ذخیره‌شده روی همین دستگاه. جستجو کن، ادامه بده یا پاک کن.', 'Every conversation saved on this device. Search, continue, or clear them.'],
  'history.searchPlaceholder': ['جستجو در عنوان و پیام‌ها…', 'Search titles and messages…'],
  'history.allProviders': ['همه‌ی ارائه‌دهندگان', 'All providers'],
  'history.count': ['{count} گفتگو', '{count} conversations'],
  'history.messages': ['{count} پیام', '{count} messages'],
  'history.emptyTitle': ['هنوز گفتگویی ثبت نشده', 'No conversations yet'],
  'history.emptySub': ['اولین گفتگو را شروع کن؛ تاریخچه به‌صورت خودکار در همین مرورگر ذخیره می‌شود.', 'Start your first chat — history is saved automatically in this browser.'],
  'history.startChat': ['شروع گفتگو', 'Start chatting'],
  'history.noResults': ['نتیجه‌ای پیدا نشد', 'Nothing found'],
  'history.noResultsSub': ['عبارت جستجو یا فیلتر ارائه‌دهنده را تغییر بده.', 'Try a different search term or provider filter.'],
  'history.delete': ['حذف گفتگو', 'Delete chat'],
  'history.rename': ['تغییر نام گفتگو', 'Rename chat'],
  'history.clearAll': ['پاک کردن همه', 'Clear all'],
  'history.deleteConfirmTitle': ['حذف این گفتگو؟', 'Delete this conversation?'],
  'history.deleteConfirmBody': ['گفتگوی «{title}» برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.', '“{title}” will be permanently deleted. This cannot be undone.'],
  'history.clearConfirmTitle': ['پاک کردن همه‌ی گفتگوها؟', 'Clear all conversations?'],
  'history.clearConfirmBody': ['همه‌ی {count} گفتگو برای همیشه حذف می‌شوند. تنظیمات و کلیدهای API دست‌نخورده می‌مانند.', 'All {count} conversations will be permanently deleted. Your settings and API keys stay untouched.'],
  'history.confirmDelete': ['حذف کن', 'Delete'],
  'history.confirmClear': ['پاک کردن همه', 'Clear everything'],
  'history.renameTitle': ['تغییر نام گفتگو', 'Rename conversation'],
  'history.renameLabel': ['عنوان جدید', 'New title'],
  'history.renamePlaceholder': ['مثلاً: ایده‌های پروژه', 'e.g. Project ideas'],
  'history.renameSave': ['ذخیره‌ی عنوان', 'Save title'],
  'history.renameEmpty': ['عنوان نمی‌تواند خالی باشد.', 'Title cannot be empty.'],
  'history.deletedToast': ['گفتگو حذف شد.', 'Conversation deleted.'],
  'history.clearedToast': ['همه‌ی گفتگوها پاک شدند.', 'All conversations cleared.'],
  'history.renamedToast': ['عنوان گفتگو به‌روزرسانی شد.', 'Conversation renamed.'],
  'history.sampleBadge': ['نمونه', 'Sample'],
  'history.updated': ['آخرین تغییر {time}', 'Updated {time}'],
  'history.searchInMessages': ['پیام‌ها', 'Messages'],
  'history.selectedProvider': ['ارائه‌دهنده', 'Provider'],
  'history.noMessages': ['هنوز پیامی ندارد', 'No messages yet'],
  'history.openBadge': ['در حال استفاده', 'Active'],

  // ── Settings view ─────────────────────────────────────────────────────
  'settings.title': ['تنظیمات', 'Settings'],
  'settings.subtitle': ['SmartBox را مطابق سلیقه و نیاز خودت شخصی‌سازی کن. تغییرات بلافاصله ذخیره می‌شوند.', 'Make SmartBox yours. Every change is saved instantly.'],
  'settings.tab.general': ['عمومی', 'General'],
  'settings.tab.appearance': ['ظاهر و رابط', 'Appearance'],
  'settings.tab.ai': ['اتصال هوش مصنوعی', 'AI Connection'],
  'settings.tab.data': ['داده‌ها', 'Data'],

  'settings.snapshot.title': ['نمای کلی فضای کاری', 'Workspace snapshot'],
  'settings.language.title': ['زبان رابط کاربری', 'Interface language'],
  'settings.language.desc': ['زبان برنامه و جهت چیدمان (راست‌به‌چپ یا چپ‌به‌راست) را انتخاب کن.', 'Choose the app language and layout direction (RTL or LTR).'],
  'settings.language.fa': ['فارسی', 'Persian'],
  'settings.language.faSub': ['رابط راست‌به‌چپ · RTL', 'Right-to-left interface · RTL'],
  'settings.language.en': ['English', 'English'],
  'settings.language.enSub': ['Left-to-right interface · LTR', 'رابط چپ‌به‌راست · LTR'],
  'settings.language.changed': ['زبان به فارسی تغییر کرد.', 'Language switched to English.'],

  'settings.theme.title': ['تم رنگی', 'Color theme'],
  'settings.theme.desc': ['حال‌وهوای محیط را عوض کن؛ تم پیش‌فرض، تیره و شیشه‌ای است.', 'Change the mood of the workspace. The default is dark and glassy.'],
  'settings.theme.obsidian': ['Obsidian', 'Obsidian'],
  'settings.theme.obsidianDesc': ['تیره، عمیق و پرانرژی', 'Dark, deep and vivid'],
  'settings.theme.midnight': ['Midnight', 'Midnight'],
  'settings.theme.midnightDesc': ['تیره‌ی خلوت و کم‌نور', 'Quiet, low-light black'],
  'settings.theme.daylight': ['Daylight', 'Daylight'],
  'settings.theme.daylightDesc': ['روشن، شفاف و آرام', 'Light, clear and calm'],
  'settings.theme.changed': ['تم به {theme} تغییر کرد.', 'Theme changed to {theme}.'],

  'settings.appearance.fontSize': ['اندازه‌ی فونت', 'Font size'],
  'settings.appearance.fontSizeDesc': ['اندازه‌ی متن پیام‌ها و رابط کاربری', 'Size of messages and interface text'],
  'settings.appearance.glass': ['شدت افکت شیشه‌ای', 'Glass intensity'],
  'settings.appearance.glassDesc': ['میزان شفافیت و عمق پنل‌های شیشه‌ای', 'How translucent and deep glass panels feel'],
  'settings.appearance.animations': ['انیمیشن‌های نرم', 'Smooth animations'],
  'settings.appearance.animationsDesc': ['حرکت‌های ملایم هنگام جابه‌جایی، باز شدن پنجره‌ها و پاسخ‌ها', 'Subtle motion for transitions, dialogs and replies'],
  'settings.appearance.density': ['تراکم پیام‌ها', 'Message density'],
  'settings.appearance.densityDesc': ['فاصله‌ی بین پیام‌ها در صفحه‌ی گفتگو', 'Spacing between messages in chat'],
  'settings.appearance.comfortable': ['راحت', 'Comfortable'],
  'settings.appearance.compact': ['فشرده', 'Compact'],
  'settings.appearance.previewTitle': ['پیش‌نمایش زنده', 'Live preview'],
  'settings.appearance.previewUser': ['یک سؤال کوتاه درباره‌ی ایده‌ی جدیدم دارم.', 'I have a quick question about my new idea.'],
  'settings.appearance.previewAssistant': ['حتماً! بگو چه چیزی در ذهن داری تا با هم قدم‌به‌قدم جلو برویم.', 'Absolutely — tell me what’s on your mind and we’ll take it step by step.'],
  'settings.appearance.previewChip': ['افکت شیشه‌ای', 'Glass effect'],
  'settings.appearance.fontValue': ['{value} پیکسل', '{value} px'],

  'settings.ai.defaultProvider': ['ارائه‌دهنده‌ی پیش‌فرض', 'Default provider'],
  'settings.ai.defaultProviderDesc': ['با ساخت گفتگوی جدید، مدل پیش‌فرض این ارائه‌دهنده انتخاب می‌شود.', 'New conversations start with this provider’s default model.'],
  'settings.ai.liveMode': ['اتصال زنده به API', 'Live API connection'],
  'settings.ai.liveModeDesc': ['وقتی روشن باشد و کلید معتبری ثبت شده باشد، پاسخ‌ها مستقیم از ارائه‌دهنده دریافت می‌شوند. در غیر این صورت موتور آزمایشی پاسخ می‌دهد.', 'When on and a valid key is saved, replies come straight from the provider. Otherwise the built-in simulator answers.'],
  'settings.ai.liveEnabled': ['اتصال زنده فعال شد.', 'Live mode is on.'],
  'settings.ai.liveEnabledNoKey': ['اتصال زنده فعال شد، اما هنوز کلیدی ثبت نشده؛ پاسخ‌ها آزمایشی می‌مانند.', 'Live mode is on, but no key is saved yet — replies will stay simulated.'],
  'settings.ai.liveDisabled': ['اتصال زنده خاموش شد؛ حالت آزمایشی فعال است.', 'Live mode is off; demo mode is active.'],
  'settings.ai.keysTitle': ['مدیریت کلیدهای API', 'API key management'],
  'settings.ai.keysDesc': ['کلید هر ارائه‌دهنده را جداگانه ثبت کن. کلیدها فقط در LocalStorage همین مرورگر ذخیره می‌شوند.', 'Save a key for each provider separately. Keys live only in this browser’s LocalStorage.'],
  'settings.ai.keyPlaceholder': ['کلید API را وارد یا جای‌گذاری کن…', 'Enter or paste your API key…'],
  'settings.ai.keyPlaceholderSaved': ['کلید ذخیره شده؛ برای جایگزینی، کلید تازه را وارد کن…', 'A key is saved; enter a new one to replace it…'],
  'settings.ai.keyTooShort': ['کلید وارد‌شده خیلی کوتاه است. کلید کامل را وارد کن.', 'That key looks too short. Paste the full API key.'],
  'settings.ai.keySaved': ['کلید {provider} ذخیره شد.', '{provider} key saved.'],
  'settings.ai.keyRemoved': ['کلید {provider} حذف شد.', '{provider} key removed.'],
  'settings.ai.keyStored': ['ذخیره شده', 'Saved'],
  'settings.ai.keyEmpty': ['بدون کلید', 'No key'],
  'settings.ai.showKey': ['نمایش کلید', 'Show key'],
  'settings.ai.hideKey': ['پنهان کردن کلید', 'Hide key'],
  'settings.ai.saveKey': ['ذخیره‌ی کلید', 'Save key'],
  'settings.ai.removeKey': ['حذف کلید', 'Remove key'],
  'settings.ai.test': ['تست اتصال', 'Test connection'],
  'settings.ai.testing': ['در حال تست…', 'Testing…'],
  'settings.ai.testSuccess': ['اتصال به {provider} برقرار شد.', 'Connected to {provider} successfully.'],
  'settings.ai.testFail': ['تست اتصال ناموفق بود: {error}', 'Connection test failed: {error}'],
  'settings.ai.testNoKey': ['برای تست اتصال، ابتدا کلید را ذخیره کن.', 'Save a key before testing the connection.'],
  'settings.ai.getKey': ['دریافت کلید', 'Get a key'],
  'settings.ai.keySavedShort': ['کلید ثبت شد', 'Key saved'],
  'settings.ai.securityNote': ['کلیدها به‌صورت متن ساده در مرورگر نگه‌داری می‌شوند و به هیچ سروری ارسال نمی‌شوند، مگر در درخواست مستقیم به خود ارائه‌دهنده. برای دستگاه‌های مشترک از این روش استفاده نکن.', 'Keys are stored as plain text in your browser and are only sent directly to the provider you call. Avoid this on shared devices.'],
  'settings.ai.readyCount': ['{ready} از {total} ارائه‌دهنده کلید دارند', '{ready} of {total} providers have a key'],
  'settings.ai.providerKeys': ['کلیدهای ارائه‌دهندگان', 'Provider keys'],
  'settings.ai.corsHint': ['درخواست‌ها مستقیم از مرورگر ارسال می‌شوند؛ برخی ارائه‌دهنده‌ها ممکن است محدودیت CORS داشته باشند.', 'Requests go directly from your browser; some providers may have CORS restrictions.'],

  'settings.data.title': ['پشتیبان‌گیری و بازیابی', 'Backup & restore'],
  'settings.data.desc': ['از تنظیمات، کلیدها و تاریخچه‌ی خود یک فایل JSON بگیر یا SmartBox را به حالت اولیه برگردان.', 'Export your settings, keys and history as JSON, or return SmartBox to its initial state.'],
  'settings.data.exportTitle': ['خروجی گرفتن از داده‌ها', 'Export your data'],
  'settings.data.exportDesc': ['دریافت فایل JSON شامل تنظیمات، کلیدهای API و همه‌ی گفتگوها.', 'Download a JSON file with your settings, API keys and all conversations.'],
  'settings.data.exportBtn': ['دانلود فایل پشتیبان', 'Download backup'],
  'settings.data.exportToast': ['فایل پشتیبان SmartBox دانلود شد.', 'Your SmartBox backup was downloaded.'],
  'settings.data.importTitle': ['بازیابی از فایل', 'Restore from file'],
  'settings.data.importDesc': ['تنظیمات و تاریخچه را از یک فایل پشتیبان معتبر SmartBox برگردان.', 'Bring back settings and history from a valid SmartBox backup file.'],
  'settings.data.importBtn': ['انتخاب فایل پشتیبان', 'Choose backup file'],
  'settings.data.importInvalid': ['این فایل یک پشتیبان معتبر SmartBox نیست.', 'This file is not a valid SmartBox backup.'],
  'settings.data.importConfirmTitle': ['جایگزینی داده‌های فعلی؟', 'Replace your current data?'],
  'settings.data.importConfirmBody': ['با بازیابی این فایل، تنظیمات، کلیدها و تاریخچه‌ی فعلی با محتوای پشتیبان جایگزین می‌شوند.', 'Restoring this file will replace your current settings, keys and history with the backup contents.'],
  'settings.data.importConfirm': ['بازیابی کن', 'Restore'],
  'settings.data.importSuccess': ['داده‌ها با موفقیت بازیابی شدند.', 'Your data was restored successfully.'],
  'settings.data.resetTitle': ['بازنشانی SmartBox', 'Reset SmartBox'],
  'settings.data.resetDesc': ['پاک کردن همه‌ی گفتگوها و کلیدها و بازگشت همه‌ی تنظیمات به حالت اولیه.', 'Delete all conversations and keys and restore every setting to its default.'],
  'settings.data.resetBtn': ['بازنشانی کامل', 'Reset everything'],
  'settings.data.resetConfirmTitle': ['بازنشانی SmartBox؟', 'Reset SmartBox?'],
  'settings.data.resetConfirmBody': ['همه‌ی گفتگوها، کلیدهای API و تنظیمات برای همیشه پاک می‌شوند و SmartBox به حالت اولیه برمی‌گردد.', 'All conversations, API keys and settings will be permanently erased and SmartBox will return to its initial state.'],
  'settings.data.resetConfirm': ['بله، بازنشانی کن', 'Yes, reset'],
  'settings.data.resetToast': ['SmartBox بازنشانی شد.', 'SmartBox has been reset.'],
  'settings.data.storageNote': ['ذخیره‌سازی محلی فعال است · داده‌ها فقط روی همین مرورگر می‌مانند.', 'Local storage is active · data stays in this browser only.'],

  // ── About view ────────────────────────────────────────────────────────
  'about.title': ['درباره SmartBox', 'About SmartBox'],
  'about.subtitle': ['یک فضای کاری سبک، خصوصی و آماده برای رشد.', 'A lightweight, private workspace built to grow.'],
  'about.version': ['نسخه {version}', 'Version {version}'],
  'about.heroTitle': ['یک جعبه، همه‌ی هوش‌ها.', 'One box, every mind.'],
  'about.heroText': ['SmartBox یک محیط مدرن و یکپارچه برای دسترسی به ابزارهای هوش مصنوعی است؛ بدون شلوغی، بدون وابستگی سنگین و با تمرکز بر تجربه‌ای روان به دو زبان فارسی و انگلیسی.', 'SmartBox is a modern, unified home for AI tools — uncluttered, dependency-light, and built around a fluid bilingual experience in Persian and English.'],
  'about.pillar1Title': ['حریم خصوصی در اولویت', 'Privacy first'],
  'about.pillar1Text': ['تنظیمات، کلیدها و تاریخچه فقط در LocalStorage همین مرورگر می‌مانند.', 'Settings, keys and history stay in this browser’s LocalStorage only.'],
  'about.pillar2Title': ['ماژولار و قابل توسعه', 'Modular by design'],
  'about.pillar2Text': ['هر ارائه‌دهنده یک آداپتور مستقل است؛ افزودن مدل یا سرویس تازه ساده است.', 'Each provider is an independent adapter, so adding a new model or service stays simple.'],
  'about.pillar3Title': ['دوزبانه‌ی واقعی', 'Truly bilingual'],
  'about.pillar3Text': ['رابط فارسی راست‌به‌چپ و انگلیسی چپ‌به‌راست، با چیدمانی که کامل جابه‌جا می‌شود.', 'A full RTL Persian interface and LTR English interface that genuinely mirror each other.'],
  'about.statProviders': ['ارائه‌دهنده', 'Providers'],
  'about.statModels': ['مدل آماده', 'Models'],
  'about.statDeps': ['فریم‌ورک', 'Frameworks'],
  'about.statDepsValue': ['صفر', 'Zero'],
  'about.statLangs': ['زبان', 'Languages'],
  'about.statFiles': ['ماژول', 'Modules'],
  'about.providersTitle': ['ارائه‌دهندگان پشتیبانی‌شده', 'Supported providers'],
  'about.providersDesc': ['همه‌ی آداپتورها آماده‌ی اتصال‌اند؛ تا وقتی کلید API ثبت نشود، موتور آزمایشی داخلی پاسخ می‌دهد.', 'Every adapter is ready to connect. Until an API key is saved, the built-in simulator answers.'],
  'about.stackTitle': ['ساخته‌شده با سادگی', 'Built with simplicity'],
  'about.stackDesc': ['بدون فریم‌ورک، بدون مرحله‌ی build و بدون کتابخانه‌های سنگین.', 'No framework, no build step, no heavy libraries.'],
  'about.faqTitle': ['پرسش‌های رایج', 'Frequently asked questions'],
  'about.faq1Q': ['آیا برای استفاده از SmartBox به کلید API نیاز دارم؟', 'Do I need an API key to use SmartBox?'],
  'about.faq1A': ['نه. در حالت آزمایشی، پاسخ‌ها با موتور شبیه‌ساز داخلی تولید می‌شوند. برای دریافت پاسخ واقعی، کلید ارائه‌دهنده را در تنظیمات ثبت کن و اتصال زنده را روشن کن.', 'No. In demo mode, replies are generated by the built-in simulator. For real responses, save a provider key in Settings and turn on live mode.'],
  'about.faq2Q': ['داده‌های من کجا ذخیره می‌شوند؟', 'Where is my data stored?'],
  'about.faq2A': ['همه‌چیز در LocalStorage مرورگر خودت می‌ماند: تنظیمات، کلیدها و تاریخچه. SmartBox سرور اختصاصی ندارد و داده‌ای جمع‌آوری نمی‌کند.', 'Everything stays in your own browser’s LocalStorage: settings, keys and history. SmartBox has no backend and collects no data.'],
  'about.faq3Q': ['چطور ارائه‌دهنده یا مدل جدید اضافه کنم؟', 'How do I add a new provider or model?'],
  'about.faq3A': ['یک کلاس جدید از OpenAICompatibleProvider یا BaseProvider بساز، مدل‌ها را معرفی کن و آن را در registry ثبت کن. رابط کاربری و انتخابگر مدل به‌صورت خودکار آن را نشان می‌دهند.', 'Create a class extending OpenAICompatibleProvider or BaseProvider, declare its models, and register it in the registry. The UI and model picker pick it up automatically.'],
  'about.faq4Q': ['آیا استفاده‌ی واقعی از API هزینه دارد؟', 'Does live API usage cost money?'],
  'about.faq4A': ['بله؛ مصرف API هر ارائه‌دهنده طبق تعرفه‌ی خودش محاسبه می‌شود. حالت آزمایشی کاملاً رایگان است و درخواستی به بیرون نمی‌فرستد.', 'Yes — each provider bills API usage according to its own pricing. Demo mode is completely free and sends no external requests.'],
  'about.ctaTitle': ['آماده‌ای شروع کنیم؟', 'Ready to dive in?'],
  'about.ctaText': ['یک گفتگوی تازه بساز، مدلت را انتخاب کن و اولین پیامت را بنویس.', 'Start a new conversation, choose your model, and write your first message.'],
  'about.ctaChat': ['شروع گفتگو', 'Start chatting'],
  'about.ctaModels': ['مشاهده‌ی مدل‌ها', 'Browse models'],
  'about.checkUpdates': ['بررسی نسخه', 'Check for updates'],
  'about.upToDate': ['SmartBox {version} — شما آخرین نسخه را دارید.', 'SmartBox {version} — you’re on the latest version.'],
  'about.footer': ['ساخته‌شده با دقت برای تجربه‌ای روان.', 'Crafted with care for a fluid experience.'],
  'about.stack1': ['HTML5', 'HTML5'],
  'about.stack2': ['CSS3 · Glassmorphism', 'CSS3 · Glassmorphism'],
  'about.stack3': ['JavaScript ES Modules', 'JavaScript ES Modules'],
  'about.stack4': ['Web Streams', 'Web Streams'],
  'about.stack5': ['LocalStorage', 'LocalStorage']
};

let currentLang = 'fa';

export function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'fa';
  return currentLang;
}

export function getLanguage() {
  return currentLang;
}

export function getDir(lang = currentLang) {
  return (lang === 'fa' ? 'fa' : 'en') === 'fa' ? 'rtl' : 'ltr';
}

export function hasKey(key) {
  return Object.prototype.hasOwnProperty.call(DICT, key);
}

export function t(key, vars = {}) {
  const entry = DICT[key];
  if (!entry) return key;
  let text = entry[currentLang === 'en' ? 1 : 0];
  for (const [name, value] of Object.entries(vars)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}

/** Pick the current language from a `{ fa, en }` object (used by provider configs). */
export function localize(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[currentLang] ?? value.en ?? value.fa ?? '';
}

export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  try {
    return new Intl.NumberFormat(currentLang === 'fa' ? 'fa-IR' : 'en-US').format(num);
  } catch (_error) {
    return currentLang === 'fa' ? String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : String(num);
  }
}

export function formatDate(timestamp, options = {}) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const locale = currentLang === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options
    }).format(date);
  } catch (_error) {
    return date.toLocaleDateString();
  }
}

export function formatTime(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const locale = currentLang === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  } catch (_error) {
    return date.toLocaleTimeString();
  }
}

export function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const locale = currentLang === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(date);
  } catch (_error) {
    return date.toLocaleString();
  }
}

export function relativeTime(timestamp) {
  const ts = new Date(timestamp).getTime();
  if (Number.isNaN(ts)) return '';
  const diff = ts - Date.now();
  const abs = Math.abs(diff);
  const locale = currentLang === 'fa' ? 'fa-IR' : 'en-US';
  if (abs < 45 * 1000) return t('time.justNow');
  try {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (abs < 60 * 60 * 1000) return rtf.format(Math.round(diff / 60000), 'minute');
    if (abs < 24 * 60 * 60 * 1000) return rtf.format(Math.round(diff / 3600000), 'hour');
    if (abs < 7 * 24 * 60 * 60 * 1000) return rtf.format(Math.round(diff / 86400000), 'day');
  } catch (_error) {
    // Fall through to an absolute date.
  }
  return formatDate(ts, { month: 'short', day: 'numeric', year: abs > 365 * 24 * 60 * 60 * 1000 ? 'numeric' : undefined });
}
