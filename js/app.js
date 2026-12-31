/**
 * SmartBox — application bootstrap.
 * Builds the glass shell (sidebar, topbar, routed view), wires hash navigation,
 * applies persisted preferences and keeps every mounted view in sync with the store.
 */
import './i18n.js';
import { t, setLanguage, getDir, localize } from './i18n.js';
import * as store from './store.js';
import { providers, getModelInfo, getProvider } from './providers/registry.js';
import { icon } from './core/icons.js';
import { logoMark, providerLogo } from './core/brand.js';
import { escapeHTML, clamp, truncate, getNativeBridge } from './core/utils.js';
import { toast } from './core/toast.js';
import { openModal } from './core/modal.js';
import { createChatView } from './views/chat.js';
import { createModelsView } from './views/models.js';
import { createHistoryView } from './views/history.js';
import { createSettingsView } from './views/settings.js';
import { createAboutView, APP_VERSION } from './views/about.js';

const ROUTES = ['chat', 'models', 'history', 'settings', 'about'];

const NAV_ITEMS = [
  { id: 'chat', icon: 'chat', key: 'nav.chat' },
  { id: 'models', icon: 'layers', key: 'nav.models' },
  { id: 'history', icon: 'history', key: 'nav.history' },
  { id: 'settings', icon: 'settings', key: 'nav.settings' },
  { id: 'about', icon: 'info', key: 'nav.about' }
];

const ROUTE_META = {
  chat: { title: 'nav.chat', sub: 'topbar.chatSub', eyebrow: 'nav.workspace' },
  models: { title: 'nav.models', sub: 'topbar.modelsSub', eyebrow: 'nav.workspace' },
  history: { title: 'nav.history', sub: 'topbar.historySub', eyebrow: 'nav.workspace' },
  settings: { title: 'nav.settings', sub: 'topbar.settingsSub', eyebrow: 'nav.workspace' },
  about: { title: 'nav.about', sub: 'topbar.aboutSub', eyebrow: 'nav.workspace' }
};

const THEME_ICONS = { obsidian: 'moon', midnight: 'star', daylight: 'sun' };

// Glass alpha/blur presets per theme (rgb comes from CSS, numbers are computed in JS).
const GLASS_PRESETS = {
  obsidian: { base: 0.05, span: 0.17, strongBase: 0.10, strongSpan: 0.20 },
  midnight: { base: 0.06, span: 0.18, strongBase: 0.12, strongSpan: 0.20 },
  daylight: { base: 0.46, span: 0.32, strongBase: 0.62, strongSpan: 0.28 }
};

const els = {};
const state = { route: null, pendingChatFocus: false };
let lastLang = null;

/* ── Preferences ──────────────────────────────────────────────────── */

function applyPreferences(settings) {
  const html = document.documentElement;
  html.lang = settings.language;
  html.dir = getDir(settings.language);
  html.dataset.theme = settings.theme;
  html.dataset.animations = settings.animations ? 'on' : 'off';
  html.dataset.density = settings.density;

  const preset = GLASS_PRESETS[settings.theme] || GLASS_PRESETS.obsidian;
  const g = (clamp(settings.glass, store.LIMITS.glass.min, store.LIMITS.glass.max) - store.LIMITS.glass.min)
    / (store.LIMITS.glass.max - store.LIMITS.glass.min);
  html.style.setProperty('--glass-alpha', (preset.base + preset.span * g).toFixed(3));
  html.style.setProperty('--glass-alpha-strong', (preset.strongBase + preset.strongSpan * g).toFixed(3));
  html.style.setProperty('--glass-blur', `${(8 + 22 * g).toFixed(1)}px`);
  html.style.setProperty('--font-size', `${settings.fontSize}px`);
  document.title = `${t('app.name')} — ${t('app.tagline')}`;
}

function previewSettings(partial) {
  const merged = store.sanitizeSettings({ ...store.getSettings(), ...partial });
  applyPreferences(merged);
}

/* ── Sidebar & topbar ─────────────────────────────────────────────── */

function renderSidebar() {
  if (!els.sidebar) return;
  const settings = store.getSettings();
  const selection = store.currentSelection();
  const info = getModelInfo(selection.providerId, selection.modelId);
  const provider = info?.provider || providers[0];
  const model = info?.model || provider.defaultModel;
  const live = store.isLiveFor(provider.id);
  const hasKey = store.hasApiKey(provider.id);
  const statusMode = live ? 'live' : hasKey ? 'keysaved' : 'demo';
  const statusText = live ? t('sidebar.statusLive') : hasKey ? t('sidebar.statusKeyDemo') : t('sidebar.statusDemo');
  const activeId = store.getState().activeConversationId;
  const recent = store.sortedConversations().slice(0, 6);

  const nav = NAV_ITEMS.map((item) => `<button type="button" class="nav__item${state.route === item.id ? ' is-active' : ''}" data-route="${item.id}"${state.route === item.id ? ' aria-current="page"' : ''}>
      ${icon(item.icon, '', 18)}<span>${escapeHTML(t(item.key))}</span>${state.route === item.id ? '<span class="nav__dot" aria-hidden="true"></span>' : ''}
    </button>`).join('');

  const recentHtml = recent.length
    ? recent.map((conversation) => `<button type="button" class="recent-item${state.route === 'chat' && conversation.id === activeId ? ' is-active' : ''}" data-open-conversation="${escapeHTML(conversation.id)}" title="${escapeHTML(conversation.title || t('sidebar.newChat'))}">
        ${icon('message', 'recent-item__icon', 15)}
        <span class="recent-item__title">${escapeHTML(truncate(conversation.title || t('sidebar.newChat'), 34))}</span>
      </button>`).join('')
    : `<p class="sidebar__empty">${escapeHTML(t('sidebar.noRecent'))}</p>`;

  els.sidebar.innerHTML = `<div class="sidebar__brand">
      <a class="brand" href="#/chat" data-route="chat" aria-label="SmartBox">
        ${logoMark(40)}
        <span class="brand__text"><strong class="brand__name">SmartBox</strong><span class="brand__tag">${escapeHTML(t('app.tagline'))}</span></span>
      </a>
      <button type="button" class="icon-btn sidebar__close" data-action="close-sidebar" aria-label="${escapeHTML(t('nav.closeMenu'))}" title="${escapeHTML(t('nav.closeMenu'))}">${icon('close', '', 18)}</button>
    </div>

    <button type="button" class="btn btn--primary new-chat-btn" data-action="new-chat">${icon('plus', '', 17)}<span>${escapeHTML(t('sidebar.newChat'))}</span><kbd class="new-chat-btn__kbd" aria-hidden="true">N</kbd></button>

    <nav class="nav" aria-label="${escapeHTML(t('nav.sidebarLabel'))}">
      <span class="nav__label">${escapeHTML(t('nav.workspace'))}</span>
      ${nav}
    </nav>

    <div class="sidebar__recent">
      <div class="sidebar__section-head">
        <span>${escapeHTML(t('sidebar.recent'))}</span>
        <button type="button" class="link-btn" data-route="history">${escapeHTML(t('sidebar.viewAll'))}</button>
      </div>
      <div class="recent-list">${recentHtml}</div>
    </div>

    <div class="sidebar__footer">
      <button type="button" class="active-model" data-action="open-picker" title="${escapeHTML(t('sidebar.switchModel'))}" aria-label="${escapeHTML(t('sidebar.switchModel'))}">
        <span class="active-model__logo" aria-hidden="true">${providerLogo(provider.id, 19)}</span>
        <span class="active-model__text">
          <span class="active-model__label">${escapeHTML(t('sidebar.activeModel'))}</span>
          <strong class="active-model__name" dir="ltr">${escapeHTML(model.name)}</strong>
        </span>
        <span class="active-model__switch" aria-hidden="true">${icon('refresh', '', 15)}</span>
      </button>
      <div class="mode-status mode-status--${statusMode}">
        <span class="mode-status__dot" aria-hidden="true"></span>
        <span class="mode-status__text">${escapeHTML(statusText)}</span>
      </div>
      <p class="sidebar__version">${escapeHTML(t('sidebar.version', { version: APP_VERSION }))}</p>
    </div>`;
}

function renderTopbar() {
  if (!els.topbar) return;
  const meta = ROUTE_META[state.route] || ROUTE_META.chat;
  const settings = store.getSettings();
  const live = settings.liveMode && store.savedKeyCount() > 0;
  const chipLabel = live ? t('common.liveShort') : t('common.demoShort');
  const chipTitle = live ? t('sidebar.statusLive') : t('sidebar.statusDemo');
  const themeName = t(`settings.theme.${settings.theme}`);
  const themeTitle = t('topbar.themeTitle', { theme: themeName });
  const langTitle = t('topbar.switchLangTitle');

  els.topbar.innerHTML = `<div class="topbar__lead">
      <button type="button" class="icon-btn topbar__menu" data-action="open-sidebar" aria-label="${escapeHTML(t('topbar.openMenu'))}" title="${escapeHTML(t('topbar.openMenu'))}">${icon('menu', '', 20)}</button>
      <div class="topbar__titles">
        <span class="topbar__eyebrow">${escapeHTML(t(meta.eyebrow))}</span>
        <h1 class="topbar__title">${escapeHTML(t(meta.title))}</h1>
        <p class="topbar__subtitle">${escapeHTML(t(meta.sub))}</p>
      </div>
    </div>
    <div class="topbar__actions">
      <button type="button" class="mode-chip mode-chip--${live ? 'live' : 'demo'}" data-action="open-ai-settings" title="${escapeHTML(chipTitle)}" aria-label="${escapeHTML(chipTitle)}">
        ${icon(live ? 'zap' : 'sparkles', '', 14)}<span>${escapeHTML(chipLabel)}</span>
      </button>
      <button type="button" class="icon-btn pill-btn" data-action="toggle-lang" title="${escapeHTML(langTitle)}" aria-label="${escapeHTML(langTitle)}">
        ${icon('globe', '', 16)}<span class="pill-btn__text">${escapeHTML(t('topbar.switchLang'))}</span>
      </button>
      <button type="button" class="icon-btn" data-action="cycle-theme" title="${escapeHTML(themeTitle)}" aria-label="${escapeHTML(themeTitle)}">
        ${icon(THEME_ICONS[settings.theme] || 'moon', '', 18)}
      </button>
    </div>`;
}

/* ── Sidebar drawer (mobile) ──────────────────────────────────────── */

function openSidebar() {
  els.sidebar?.classList.add('is-open');
  els.backdrop?.classList.add('is-visible');
  document.body.classList.add('sidebar-open');
}

function closeSidebar() {
  els.sidebar?.classList.remove('is-open');
  els.backdrop?.classList.remove('is-visible');
  document.body.classList.remove('sidebar-open');
}

/* ── Routing & views ──────────────────────────────────────────────── */

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split(/[?/]/)[0];
  return ROUTES.includes(raw) ? raw : '';
}

function applyRoute(route) {
  const next = ROUTES.includes(route) ? route : 'chat';
  const previous = state.route;
  if (previous && previous !== next && views[previous]) {
    views[previous].unmount();
  }
  state.route = next;
  closeSidebar();
  renderSidebar();
  renderTopbar();

  if (els.view) {
    els.view.className = `view view--${next}`;
    els.view.innerHTML = '';
    els.view.setAttribute('aria-label', t(ROUTE_META[next].title));
    views[next].mount(els.view);
  }

  if (next === 'chat' && state.pendingChatFocus) {
    state.pendingChatFocus = false;
    requestAnimationFrame(() => views.chat.focusComposer());
  }
}

function navigate(route) {
  if (!ROUTES.includes(route)) return;
  closeSidebar();
  if (state.route === route) return;
  const target = `#/${route}`;
  if (window.location.hash === target) {
    applyRoute(route);
  } else {
    window.location.hash = target;
  }
}

function focusChatSoon() {
  if (state.route === 'chat') {
    requestAnimationFrame(() => views.chat.focusComposer());
  } else {
    state.pendingChatFocus = true;
  }
}

function requestNewChat() {
  closeSidebar();
  views.chat.abortForLeave();
  store.startNewChat();
  navigate('chat');
  focusChatSoon();
}

function openConversation(id) {
  if (!store.getConversation(id)) return;
  closeSidebar();
  views.chat.abortForLeave();
  store.setActiveConversation(id);
  navigate('chat');
  focusChatSoon();
}

function startChatWith(providerId, modelId) {
  const provider = getProvider(providerId);
  const model = provider?.getModel(modelId) || provider?.defaultModel;
  if (!provider || !model) return;
  closeSidebar();
  views.chat.abortForLeave();
  store.startNewChat();
  const selection = store.setActiveModel(provider.id, model.id);
  if (selection) toast(t('models.chatToast', { model: selection.model.name }), { type: 'success' });
  navigate('chat');
  focusChatSoon();
}

function openSettings(tab = 'general', providerId = null) {
  closeSidebar();
  views.settings.open(tab, providerId);
  navigate('settings');
}

function switchLanguage() {
  const settings = store.getSettings();
  const next = settings.language === 'fa' ? 'en' : 'fa';
  store.setSetting('language', next);
  toast(t('settings.language.changed'), { type: 'success' });
}

function cycleTheme() {
  const settings = store.getSettings();
  const index = store.THEMES.indexOf(settings.theme);
  const next = store.THEMES[(index + 1) % store.THEMES.length];
  store.setSetting('theme', next);
  toast(t('settings.theme.changed', { theme: t(`settings.theme.${next}`) }), { type: 'success' });
}

/* ── Model picker dialog ──────────────────────────────────────────── */

function providerPickerBadge(provider) {
  const settings = store.getSettings();
  if (!store.hasApiKey(provider.id)) {
    return `<span class="badge badge--muted">${icon('lock', '', 11)}<span>${escapeHTML(t('picker.keyMissing'))}</span></span>`;
  }
  if (settings.liveMode) {
    return `<span class="badge badge--success">${icon('zap', '', 11)}<span>${escapeHTML(t('common.live'))}</span></span>`;
  }
  return `<span class="badge badge--warning">${icon('key', '', 11)}<span>${escapeHTML(t('picker.liveOff'))}</span></span>`;
}

function pickerListHtml(query) {
  const q = query.trim().toLowerCase();
  const selection = store.currentSelection();
  const groups = providers.map((provider) => {
    const models = provider.models.filter((model) => {
      if (!q) return true;
      const haystack = [provider.name, provider.id, model.name, model.id, ...(model.tags || []).map((tag) => t(`tag.${tag}`))].join(' ').toLowerCase();
      return haystack.includes(q);
    });
    if (!models.length) return '';
    const rows = models.map((model) => {
      const selected = selection.providerId === provider.id && selection.modelId === model.id;
      const tags = (model.tags || []).slice(0, 2).map((tag) => `<span class="tag">${escapeHTML(t(`tag.${tag}`))}</span>`).join('');
      return `<button type="button" class="picker-model${selected ? ' is-selected' : ''}" role="option" aria-selected="${selected}" data-pick-provider="${provider.id}" data-pick-model="${escapeHTML(model.id)}">
        <span class="picker-model__main">
          <strong dir="ltr">${escapeHTML(model.name)}</strong>
          <span>${model.id === provider.defaultModel.id ? `${escapeHTML(t('models.defaultBadge'))} · ` : ''}${escapeHTML(localize(model.desc))}</span>
        </span>
        <span class="picker-model__side">${tags}${selected ? `<span class="picker-model__check">${icon('check', '', 14)}</span>` : ''}</span>
      </button>`;
    }).join('');
    return `<section class="picker-group">
      <header class="picker-group__head">
        ${providerLogo(provider.id, 18)}
        <strong class="picker-group__name" dir="ltr">${escapeHTML(provider.name)}</strong>
        ${providerPickerBadge(provider)}
      </header>
      <div class="picker-group__models">${rows}</div>
    </section>`;
  }).filter(Boolean).join('');

  if (!groups) {
    return `<div class="picker-empty">${icon('search', '', 24)}<p>${escapeHTML(t('picker.noResults'))}</p></div>`;
  }
  return groups;
}

function openModelPicker() {
  closeSidebar();
  const body = document.createElement('div');
  body.className = 'picker';
  body.innerHTML = `<p class="picker__sub">${escapeHTML(t('picker.subtitle'))}</p>
    <label class="search-field picker__search" for="pickerSearch">
      ${icon('search', '', 17)}
      <input id="pickerSearch" type="search" inputmode="search" autocomplete="off" placeholder="${escapeHTML(t('picker.search'))}" aria-label="${escapeHTML(t('picker.search'))}">
    </label>
    <div class="picker__list" id="pickerList" role="listbox" aria-label="${escapeHTML(t('picker.title'))}">${pickerListHtml('')}</div>
    <div class="picker__foot">
      <span class="picker__hint">${icon('info', '', 14)}<span>${escapeHTML(t('picker.demoHint'))}</span></span>
      <button type="button" class="text-link" data-picker-action="manage-keys">${icon('key', '', 14)}<span>${escapeHTML(t('picker.manageKeys'))}</span></button>
    </div>`;

  const modal = openModal({ title: t('picker.title'), body, size: 'lg', className: 'modal--picker' });
  const list = body.querySelector('#pickerList');
  const search = body.querySelector('#pickerSearch');

  search.addEventListener('input', () => {
    list.innerHTML = pickerListHtml(search.value);
  });

  body.addEventListener('click', (event) => {
    const manage = event.target.closest('[data-picker-action="manage-keys"]');
    if (manage) {
      modal.close();
      openSettings('ai');
      return;
    }
    const option = event.target.closest('[data-pick-provider]');
    if (!option) return;
    const providerId = option.getAttribute('data-pick-provider');
    const modelId = option.getAttribute('data-pick-model');
    const provider = getProvider(providerId);
    const model = provider?.getModel(modelId);
    if (!provider || !model) return;
    store.setActiveModel(provider.id, model.id);
    modal.close();
    toast(t('picker.selectedToast', { model: model.name }), { type: 'success' });
    focusChatSoon();
  });

  requestAnimationFrame(() => search.focus({ preventScroll: true }));
}

/* ── Shell events ─────────────────────────────────────────────────── */

function onShellClick(event) {
  const routeEl = event.target.closest('[data-route]');
  if (routeEl) {
    event.preventDefault();
    navigate(routeEl.getAttribute('data-route'));
    return;
  }

  const conversationEl = event.target.closest('[data-open-conversation]');
  if (conversationEl) {
    event.preventDefault();
    openConversation(conversationEl.getAttribute('data-open-conversation'));
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) {
    if (event.target === els.backdrop) closeSidebar();
    return;
  }
  const action = actionEl.getAttribute('data-action');
  if (action === 'open-sidebar') openSidebar();
  else if (action === 'close-sidebar') closeSidebar();
  else if (action === 'new-chat') requestNewChat();
  else if (action === 'open-picker') openModelPicker();
  else if (action === 'toggle-lang') switchLanguage();
  else if (action === 'cycle-theme') cycleTheme();
  else if (action === 'open-ai-settings') openSettings('ai');
}

function onShellKeydown(event) {
  const target = event.target;
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || target?.isContentEditable;

  if (event.key === 'Escape') {
    if (document.body.classList.contains('sidebar-open') && !document.querySelector('.modal-backdrop.is-open')) {
      closeSidebar();
    }
    return;
  }

  if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'n' && !typing) {
    event.preventDefault();
    requestNewChat();
    return;
  }

  if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'm' && !typing) {
    event.preventDefault();
    openModelPicker();
  }
}

/* ── Store subscription ───────────────────────────────────────────── */

function onStoreChange() {
  const settings = store.getSettings();
  if (settings.language !== lastLang) {
    lastLang = settings.language;
    setLanguage(settings.language);
  }
  applyPreferences(settings);
  if (els.sidebar) {
    renderSidebar();
    renderTopbar();
  }
  const view = views[state.route];
  if (view?.refresh) view.refresh();
}

/* ── Boot ─────────────────────────────────────────────────────────── */

function renderShell() {
  const appRoot = document.getElementById('app');
  appRoot.innerHTML = `<div class="ambient" aria-hidden="true">
      <span class="ambient__blob ambient__blob--a"></span>
      <span class="ambient__blob ambient__blob--b"></span>
      <span class="ambient__blob ambient__blob--c"></span>
      <span class="ambient__grid"></span>
      <span class="ambient__vignette"></span>
    </div>
    <div class="shell">
      <aside class="sidebar glass" id="sidebar"></aside>
      <div class="sidebar-backdrop" id="sidebarBackdrop" aria-hidden="true"></div>
      <div class="main">
        <header class="topbar" id="topbar"></header>
        <main class="view" id="view" tabindex="-1"></main>
      </div>
    </div>`;

  els.sidebar = appRoot.querySelector('#sidebar');
  els.backdrop = appRoot.querySelector('#sidebarBackdrop');
  els.topbar = appRoot.querySelector('#topbar');
  els.view = appRoot.querySelector('#view');
  els.app = appRoot;

  appRoot.addEventListener('click', onShellClick);
  document.addEventListener('keydown', onShellKeydown);
  window.addEventListener('hashchange', () => {
    const route = parseHash() || 'chat';
    if (route !== state.route) applyRoute(route);
  });
}

const app = {
  navigate,
  requestNewChat,
  openConversation,
  startChatWith,
  openSettings,
  openModelPicker,
  previewSettings,
  handleConversationRemoved(id) {
    const chatState = views.chat.debugState();
    if (chatState.phase !== 'idle' && chatState.streamConvId === id) views.chat.abortForLeave();
  },
  handleConversationsCleared() {
    views.chat.abortForLeave();
  },
  beforeDataReplace() {
    views.chat.abortForLeave();
  }
};

const views = {
  chat: createChatView(app),
  models: createModelsView(app),
  history: createHistoryView(app),
  settings: createSettingsView(app),
  about: createAboutView(app)
};

/**
 * Register the offline shell (PWA). Skipped inside the Android wrapper — the
 * assets are already bundled there — and on plain http (non-localhost) origins
 * where service workers are not available.
 */
function registerOfflineShell() {
  if (!('serviceWorker' in navigator) || getNativeBridge()) return;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  if (window.location.protocol !== 'https:' && !local) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline support is an enhancement; the app works without it.
    });
  }, { once: true });
}

function boot() {
  renderShell();
  const settings = store.getSettings();
  lastLang = settings.language;
  setLanguage(settings.language);
  applyPreferences(settings);
  store.subscribe(onStoreChange);

  const initial = parseHash();
  if (!initial) {
    state.route = null;
    try {
      window.location.hash = '#/chat';
    } catch (_error) {
      // Ignore — routing still works in memory.
    }
    applyRoute('chat');
  } else {
    applyRoute(initial);
  }
  registerOfflineShell();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

