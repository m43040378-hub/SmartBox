/**
 * SmartBox — Settings view.
 * Four glass tabs: General (language + snapshot), Appearance (theme, typography,
 * glass, motion, density, live preview), AI Connection (default provider, live mode,
 * API keys, connection tests) and Data (export, import, reset).
 */
import { t, formatNumber, getLanguage } from '../i18n.js';
import * as store from '../store.js';
import { providers, getProvider, getModelInfo } from '../providers/registry.js';
import { icon } from '../core/icons.js';
import { providerLogo } from '../core/brand.js';
import { escapeHTML, downloadFile } from '../core/utils.js';
import { toast } from '../core/toast.js';
import { confirmDialog } from '../core/modal.js';

const TABS = [
  { id: 'general', icon: 'sliders' },
  { id: 'appearance', icon: 'palette' },
  { id: 'ai', icon: 'key' },
  { id: 'data', icon: 'database' }
];

function maskKey(key) {
  const value = String(key || '');
  if (value.length <= 8) return '•'.repeat(Math.max(4, Math.min(value.length, 8)));
  return `${value.slice(0, 4)}${'•'.repeat(8)}${value.slice(-4)}`;
}

function percentLabel(value) {
  return `${formatNumber(value)}${getLanguage() === 'fa' ? '٪' : '%'}`;
}

export function createSettingsView(app) {
  let root = null;
  let els = {};
  const state = { tab: 'general', revealed: new Set(), testing: new Set(), pendingProviderFocus: null };

  /* ── Shared bits ─────────────────────────────────────────────────── */

  function cardHead(iconName, title, desc = '') {
    return `<header class="settings-card__head">
      <span class="section-icon">${icon(iconName, '', 19)}</span>
      <div class="settings-card__heading"><h3>${escapeHTML(title)}</h3>${desc ? `<p>${escapeHTML(desc)}</p>` : ''}</div>
    </header>`;
  }

  function switchHtml(action, checked, label) {
    return `<button type="button" class="switch${checked ? ' is-on' : ''}" role="switch" aria-checked="${checked}" data-action="${action}" aria-label="${escapeHTML(label)}"><span class="switch__thumb" aria-hidden="true"></span></button>`;
  }

  /* ── General tab ─────────────────────────────────────────────────── */

  function generalHtml() {
    const settings = store.getSettings();
    const languageCards = store.LANGUAGES.map((lang) => {
      const selected = settings.language === lang;
      return `<button type="button" class="choice-card${selected ? ' is-selected' : ''}" role="radio" aria-checked="${selected}" data-action="set-language" data-value="${lang}">
        <span class="choice-card__glyph" aria-hidden="true">${lang === 'fa' ? 'فا' : 'EN'}</span>
        <span class="choice-card__text">
          <strong>${escapeHTML(t(`settings.language.${lang}`))}</strong>
          <span>${escapeHTML(t(`settings.language.${lang}Sub`))}</span>
        </span>
        <span class="choice-card__check" aria-hidden="true">${selected ? icon('check', '', 15) : ''}</span>
      </button>`;
    }).join('');

    const defaultProvider = getProvider(settings.defaultProvider) || providers[0];
    const selection = store.currentSelection();
    const selectionInfo = getModelInfo(selection.providerId, selection.modelId);
    const conversations = store.getState().conversations;
    const userMessages = conversations.reduce((sum, conversation) => sum + conversation.messages.length, 0);

    const rows = [
      {
        icon: 'globe',
        label: t('settings.language.title'),
        value: t(`settings.language.${settings.language}`)
      },
      {
        icon: 'layers',
        label: t('settings.ai.defaultProvider'),
        value: defaultProvider.name
      },
      {
        icon: 'sparkles',
        label: t('sidebar.activeModel'),
        value: selectionInfo ? selectionInfo.model.name : '—'
      },
      {
        icon: 'history',
        label: t('history.title'),
        value: `${t('history.count', { count: formatNumber(conversations.length) })} · ${t('history.messages', { count: formatNumber(userMessages) })}`
      }
    ].map((row) => `<div class="snapshot-row">
      <span class="snapshot-row__icon">${icon(row.icon, '', 15)}</span>
      <span class="snapshot-row__label">${escapeHTML(row.label)}</span>
      <strong class="snapshot-row__value" dir="auto">${escapeHTML(row.value)}</strong>
    </div>`).join('');

    return `<div class="settings-stack">
      <article class="settings-card glass">
        ${cardHead('globe', t('settings.language.title'), t('settings.language.desc'))}
        <div class="choice-grid choice-grid--2" role="radiogroup" aria-label="${escapeHTML(t('settings.language.title'))}">${languageCards}</div>
      </article>
      <article class="settings-card glass">
        ${cardHead('layers', t('settings.snapshot.title'))}
        <div class="snapshot">${rows}</div>
      </article>
    </div>`;
  }

  /* ── Appearance tab ──────────────────────────────────────────────── */

  function appearanceHtml() {
    const settings = store.getSettings();

    const themeCards = store.THEMES.map((theme) => {
      const selected = settings.theme === theme;
      return `<button type="button" class="theme-card theme-card--${theme}${selected ? ' is-selected' : ''}" role="radio" aria-checked="${selected}" data-action="set-theme" data-value="${theme}">
        <span class="theme-swatch" aria-hidden="true">
          <span class="theme-swatch__side"></span>
          <span class="theme-swatch__main"><i></i><i></i><i></i></span>
        </span>
        <span class="theme-card__text">
          <strong>${escapeHTML(t(`settings.theme.${theme}`))}</strong>
          <span>${escapeHTML(t(`settings.theme.${theme}Desc`))}</span>
        </span>
        <span class="choice-card__check" aria-hidden="true">${selected ? icon('check', '', 15) : ''}</span>
      </button>`;
    }).join('');

    const fontValue = t('settings.appearance.fontValue', { value: formatNumber(settings.fontSize) });

    return `<div class="settings-stack">
      <article class="settings-card glass">
        ${cardHead('palette', t('settings.theme.title'), t('settings.theme.desc'))}
        <div class="theme-grid" role="radiogroup" aria-label="${escapeHTML(t('settings.theme.title'))}">${themeCards}</div>
      </article>

      <article class="settings-card glass">
        <div class="slider-block">
          <div class="slider-block__head">
            <div><h3>${escapeHTML(t('settings.appearance.fontSize'))}</h3><p>${escapeHTML(t('settings.appearance.fontSizeDesc'))}</p></div>
            <output class="value-pill" id="optFontValue" for="optFont">${escapeHTML(fontValue)}</output>
          </div>
          <input type="range" class="range" id="optFont" data-preview="fontSize" min="${store.LIMITS.fontSize.min}" max="${store.LIMITS.fontSize.max}" step="1" value="${settings.fontSize}" aria-label="${escapeHTML(t('settings.appearance.fontSize'))}">
        </div>
        <div class="divider"></div>
        <div class="slider-block">
          <div class="slider-block__head">
            <div><h3>${escapeHTML(t('settings.appearance.glass'))}</h3><p>${escapeHTML(t('settings.appearance.glassDesc'))}</p></div>
            <output class="value-pill" id="optGlassValue" for="optGlass">${escapeHTML(percentLabel(settings.glass))}</output>
          </div>
          <input type="range" class="range" id="optGlass" data-preview="glass" min="${store.LIMITS.glass.min}" max="${store.LIMITS.glass.max}" step="1" value="${settings.glass}" aria-label="${escapeHTML(t('settings.appearance.glass'))}">
        </div>
      </article>

      <article class="settings-card glass">
        <div class="toggle-row">
          <div class="settings-card__heading">
            <h3>${escapeHTML(t('settings.appearance.animations'))}</h3>
            <p>${escapeHTML(t('settings.appearance.animationsDesc'))}</p>
          </div>
          ${switchHtml('toggle-animations', settings.animations, t('settings.appearance.animations'))}
        </div>
        <div class="divider"></div>
        <div class="setting-block">
          <h3>${escapeHTML(t('settings.appearance.density'))}</h3>
          <p>${escapeHTML(t('settings.appearance.densityDesc'))}</p>
          <div class="segmented" role="radiogroup" aria-label="${escapeHTML(t('settings.appearance.density'))}">
            <button type="button" role="radio" aria-checked="${settings.density === 'comfortable'}" class="${settings.density === 'comfortable' ? 'is-active' : ''}" data-action="set-density" data-value="comfortable">${icon('layers', '', 14)}<span>${escapeHTML(t('settings.appearance.comfortable'))}</span></button>
            <button type="button" role="radio" aria-checked="${settings.density === 'compact'}" class="${settings.density === 'compact' ? 'is-active' : ''}" data-action="set-density" data-value="compact">${icon('sliders', '', 14)}<span>${escapeHTML(t('settings.appearance.compact'))}</span></button>
          </div>
        </div>
      </article>

      <article class="settings-card glass">
        ${cardHead('eye', t('settings.appearance.previewTitle'))}
        <div class="preview-chat" aria-hidden="true">
          <div class="preview-msg preview-msg--user"><span>${escapeHTML(t('settings.appearance.previewUser'))}</span></div>
          <div class="preview-msg preview-msg--assistant">
            <span class="preview-msg__avatar">${icon('sparkles', '', 14)}</span>
            <span>${escapeHTML(t('settings.appearance.previewAssistant'))}</span>
          </div>
          <span class="preview-chip">${icon('layers', '', 13)}<span>${escapeHTML(t('settings.appearance.previewChip'))}</span></span>
        </div>
      </article>
    </div>`;
  }

  /* ── AI Connection tab ───────────────────────────────────────────── */

  function keyRowHtml(provider) {
    const settings = store.getSettings();
    const hasKey = store.hasApiKey(provider.id);
    const revealed = state.revealed.has(provider.id);
    const testing = state.testing.has(provider.id);
    const savedKey = settings.apiKeys[provider.id] || '';
    const visLabel = revealed ? t('settings.ai.hideKey') : t('settings.ai.showKey');

    return `<div class="key-row${hasKey ? ' has-key' : ''}" data-key-row="${provider.id}" id="keyRow-${provider.id}">
      <div class="key-row__head">
        <span class="key-row__logo" aria-hidden="true">${providerLogo(provider.id, 20)}</span>
        <div class="key-row__title">
          <strong dir="ltr">${escapeHTML(provider.name)}</strong>
          <span class="key-state${hasKey ? ' key-state--saved' : ''}">${icon(hasKey ? 'checkCircle' : 'lock', '', 12)}<span>${escapeHTML(hasKey ? t('settings.ai.keyStored') : t('settings.ai.keyEmpty'))}</span></span>
        </div>
        ${hasKey ? `<code class="key-mask" dir="ltr" title="${escapeHTML(t('settings.ai.keyStored'))}">${escapeHTML(maskKey(savedKey))}</code>` : ''}
        ${provider.docsUrl ? `<a class="text-link text-link--sm" href="${escapeHTML(provider.docsUrl)}" target="_blank" rel="noopener noreferrer">${icon('external', '', 12)}<span>${escapeHTML(t('settings.ai.getKey'))}</span></a>` : ''}
      </div>
      <div class="key-row__form">
        <div class="key-input-wrap">
          <input type="${revealed ? 'text' : 'password'}" class="input key-input" id="keyInput-${provider.id}" data-key-input="${provider.id}" placeholder="${escapeHTML(hasKey ? t('settings.ai.keyPlaceholderSaved') : t('settings.ai.keyPlaceholder'))}" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" aria-label="${escapeHTML(`${provider.name} API key`)}">
          <button type="button" class="icon-btn key-eye" data-action="toggle-key-vis" data-provider="${provider.id}" aria-label="${escapeHTML(visLabel)}" title="${escapeHTML(visLabel)}">${icon(revealed ? 'eyeOff' : 'eye', '', 17)}</button>
        </div>
        <button type="button" class="btn btn--primary btn--sm" data-action="save-key" data-provider="${provider.id}">${icon('check', '', 15)}<span>${escapeHTML(t('settings.ai.saveKey'))}</span></button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="test-key" data-provider="${provider.id}"${(!hasKey || testing) ? ' disabled' : ''} title="${escapeHTML(hasKey ? t('settings.ai.test') : t('settings.ai.testNoKey'))}">${icon('zap', '', 15)}<span>${escapeHTML(testing ? t('settings.ai.testing') : t('settings.ai.test'))}</span></button>
        ${hasKey ? `<button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-action="remove-key" data-provider="${provider.id}">${icon('trash', '', 15)}<span>${escapeHTML(t('settings.ai.removeKey'))}</span></button>` : ''}
      </div>
      <p class="key-row__hint" dir="ltr">${escapeHTML(provider.keyHint || 'API key')}</p>
    </div>`;
  }

  function aiHtml() {
    const settings = store.getSettings();
    const saved = store.savedKeyCount();
    const providerChoices = providers.map((provider) => {
      const selected = settings.defaultProvider === provider.id;
      return `<button type="button" class="provider-choice${selected ? ' is-selected' : ''}" role="radio" aria-checked="${selected}" data-action="set-default-provider" data-value="${provider.id}">
        <span class="provider-choice__logo" aria-hidden="true">${providerLogo(provider.id, 21)}</span>
        <span class="provider-choice__text">
          <strong dir="ltr">${escapeHTML(provider.name)}</strong>
          <span dir="ltr">${escapeHTML(provider.defaultModel.name)}</span>
        </span>
        <span class="provider-choice__radio" aria-hidden="true">${selected ? icon('check', '', 13) : ''}</span>
      </button>`;
    }).join('');

    return `<div class="settings-stack">
      <article class="settings-card glass">
        ${cardHead('layers', t('settings.ai.defaultProvider'), t('settings.ai.defaultProviderDesc'))}
        <div class="provider-choices" role="radiogroup" aria-label="${escapeHTML(t('settings.ai.defaultProvider'))}">${providerChoices}</div>
      </article>

      <article class="settings-card glass">
        <div class="toggle-row">
          <div class="settings-card__head settings-card__head--compact">
            <span class="section-icon">${icon('zap', '', 19)}</span>
            <div class="settings-card__heading">
              <h3>${escapeHTML(t('settings.ai.liveMode'))}</h3>
              <p>${escapeHTML(t('settings.ai.liveModeDesc'))}</p>
            </div>
          </div>
          ${switchHtml('toggle-live', settings.liveMode, t('settings.ai.liveMode'))}
        </div>
      </article>

      <article class="settings-card glass" id="keysCard">
        <div class="settings-card__head settings-card__head--split">
          <div class="settings-card__head-main">
            <span class="section-icon">${icon('key', '', 19)}</span>
            <div class="settings-card__heading">
              <h3>${escapeHTML(t('settings.ai.keysTitle'))}</h3>
              <p>${escapeHTML(t('settings.ai.keysDesc'))}</p>
            </div>
          </div>
          <span class="badge badge--muted">${escapeHTML(t('settings.ai.readyCount', { ready: formatNumber(saved), total: formatNumber(providers.length) }))}</span>
        </div>
        <div class="key-list">${providers.map(keyRowHtml).join('')}</div>
        <div class="inline-notes">
          <p class="inline-note">${icon('shield', '', 15)}<span>${escapeHTML(t('settings.ai.securityNote'))}</span></p>
          <p class="inline-note inline-note--muted">${icon('info', '', 15)}<span>${escapeHTML(t('settings.ai.corsHint'))}</span></p>
        </div>
      </article>
    </div>`;
  }

  /* ── Data tab ────────────────────────────────────────────────────── */

  function dataHtml() {
    return `<div class="settings-stack">
      <article class="settings-card glass">
        <div class="data-row">
          <div class="data-row__body">
            ${cardHead('download', t('settings.data.exportTitle'), t('settings.data.exportDesc'))}
          </div>
          <button type="button" class="btn btn--primary" data-action="export-data">${icon('download', '', 16)}<span>${escapeHTML(t('settings.data.exportBtn'))}</span></button>
        </div>
      </article>

      <article class="settings-card glass">
        <div class="data-row">
          <div class="data-row__body">
            ${cardHead('upload', t('settings.data.importTitle'), t('settings.data.importDesc'))}
          </div>
          <button type="button" class="btn btn--ghost" data-action="import-data">${icon('upload', '', 16)}<span>${escapeHTML(t('settings.data.importBtn'))}</span></button>
          <input type="file" id="importFile" class="sr-only" accept="application/json,.json" tabindex="-1" aria-hidden="true">
        </div>
      </article>

      <article class="settings-card glass settings-card--danger">
        <div class="data-row">
          <div class="data-row__body">
            ${cardHead('alert', t('settings.data.resetTitle'), t('settings.data.resetDesc'))}
          </div>
          <button type="button" class="btn btn--danger" data-action="reset-data">${icon('trash', '', 16)}<span>${escapeHTML(t('settings.data.resetBtn'))}</span></button>
        </div>
      </article>

      <p class="storage-note glass">${icon('database', '', 15)}<span>${escapeHTML(t('settings.data.storageNote'))}</span></p>
    </div>`;
  }

  /* ── Shell ───────────────────────────────────────────────────────── */

  function tabPanelHtml() {
    if (state.tab === 'appearance') return appearanceHtml();
    if (state.tab === 'ai') return aiHtml();
    if (state.tab === 'data') return dataHtml();
    return generalHtml();
  }

  function render() {
    if (!root) return;
    root.innerHTML = `<div class="page settings-page">
      <nav class="tabs glass" role="tablist" aria-label="${escapeHTML(t('settings.title'))}">
        ${TABS.map((tab) => `<button type="button" class="tab${state.tab === tab.id ? ' is-active' : ''}" role="tab" id="tab-${tab.id}" aria-selected="${state.tab === tab.id}" aria-controls="settingsPanel" tabindex="${state.tab === tab.id ? '0' : '-1'}" data-action="set-tab" data-tab="${tab.id}">
          ${icon(tab.icon, '', 16)}<span>${escapeHTML(t(`settings.tab.${tab.id}`))}</span>
        </button>`).join('')}
      </nav>
      <div class="settings-panel" id="settingsPanel" role="tabpanel" aria-labelledby="tab-${state.tab}">${tabPanelHtml()}</div>
    </div>`;
    els = {
      file: root.querySelector('#importFile'),
      fontOutput: root.querySelector('#optFontValue'),
      glassOutput: root.querySelector('#optGlassValue')
    };
    applyPendingFocus();
  }

  function applyPendingFocus() {
    if (!state.pendingProviderFocus || !root) return;
    const providerId = state.pendingProviderFocus;
    state.pendingProviderFocus = null;
    requestAnimationFrame(() => {
      if (!root) return;
      const row = root.querySelector(`[data-key-row="${providerId}"]`);
      if (!row) return;
      const smooth = store.getSettings().animations;
      row.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
      row.classList.add('is-highlight');
      const input = row.querySelector('[data-key-input]');
      if (input) input.focus({ preventScroll: true });
      window.setTimeout(() => row.classList.remove('is-highlight'), 1800);
    });
  }

  function updateTestButton(providerId) {
    if (!root) return;
    const btn = root.querySelector(`[data-action="test-key"][data-provider="${providerId}"]`);
    if (!btn) return;
    const testing = state.testing.has(providerId);
    const hasKey = store.hasApiKey(providerId);
    btn.disabled = testing || !hasKey;
    btn.innerHTML = `${icon('zap', '', 15)}<span>${escapeHTML(testing ? t('settings.ai.testing') : t('settings.ai.test'))}</span>`;
    btn.title = hasKey ? t('settings.ai.test') : t('settings.ai.testNoKey');
  }

  /* ── Actions ─────────────────────────────────────────────────────── */

  function setTab(tab) {
    if (!TABS.some((item) => item.id === tab) || state.tab === tab) return;
    state.tab = tab;
    render();
  }

  function saveKey(provider) {
    const input = root?.querySelector(`[data-key-input="${provider.id}"]`);
    if (!input) return;
    const value = input.value.trim();
    if (value.length < 8) {
      toast(t('settings.ai.keyTooShort'), { type: 'warning' });
      input.focus();
      return;
    }
    state.revealed.delete(provider.id);
    store.setApiKey(provider.id, value);
    toast(t('settings.ai.keySaved', { provider: provider.name }), { type: 'success' });
  }

  async function testKey(provider) {
    if (state.testing.has(provider.id)) return;
    const apiKey = store.getSettings().apiKeys[provider.id] || '';
    if (!apiKey) {
      toast(t('settings.ai.testNoKey'), { type: 'info' });
      return;
    }
    state.testing.add(provider.id);
    updateTestButton(provider.id);
    try {
      await provider.testConnection({ apiKey });
      toast(t('settings.ai.testSuccess', { provider: provider.name }), { type: 'success' });
    } catch (error) {
      let message;
      if (error?.code === 'network' || error instanceof TypeError) message = t('chat.errorNetwork');
      else if (error?.code === 'http') message = error.detail || error.message || t('chat.errorGeneric');
      else message = error?.message || t('chat.errorGeneric');
      toast(t('settings.ai.testFail', { error: message }), { type: 'error', duration: 5600 });
    } finally {
      state.testing.delete(provider.id);
      updateTestButton(provider.id);
    }
  }

  function exportData() {
    const data = store.exportData();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    downloadFile(`smartbox-backup-${stamp}.json`, JSON.stringify(data, null, 2), 'application/json');
    toast(t('settings.data.exportToast'), { type: 'success' });
  }

  async function handleImportFile(file) {
    let data = null;
    try {
      const text = await file.text();
      data = JSON.parse(text);
    } catch (_error) {
      data = null;
    }
    if (!data || !store.validateImport(data)) {
      toast(t('settings.data.importInvalid'), { type: 'error' });
      return;
    }
    const ok = await confirmDialog({
      title: t('settings.data.importConfirmTitle'),
      message: t('settings.data.importConfirmBody'),
      confirmLabel: t('settings.data.importConfirm'),
      cancelLabel: t('common.cancel'),
      tone: 'primary',
      iconName: 'upload'
    });
    if (!ok) return;
    app.beforeDataReplace?.();
    const restored = store.importData(data);
    if (restored) toast(t('settings.data.importSuccess'), { type: 'success' });
    else toast(t('settings.data.importInvalid'), { type: 'error' });
  }

  async function handleReset() {
    const ok = await confirmDialog({
      title: t('settings.data.resetConfirmTitle'),
      message: t('settings.data.resetConfirmBody'),
      confirmLabel: t('settings.data.resetConfirm'),
      cancelLabel: t('common.cancel'),
      tone: 'danger'
    });
    if (!ok) return;
    app.beforeDataReplace?.();
    store.resetAll();
    toast(t('settings.data.resetToast'), { type: 'success' });
  }

  /* ── Events ──────────────────────────────────────────────────────── */

  function onClick(event) {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    const settings = store.getSettings();

    if (action === 'set-tab') {
      setTab(actionBtn.getAttribute('data-tab'));
      const tabId = actionBtn.getAttribute('data-tab');
      requestAnimationFrame(() => root?.querySelector(`#tab-${tabId}`)?.focus({ preventScroll: true }));
      return;
    }

    if (action === 'set-language') {
      const value = actionBtn.getAttribute('data-value');
      if (value === settings.language) return;
      store.setSetting('language', value);
      toast(t('settings.language.changed'), { type: 'success' });
      return;
    }

    if (action === 'set-theme') {
      const value = actionBtn.getAttribute('data-value');
      if (value === settings.theme) return;
      store.setSetting('theme', value);
      toast(t('settings.theme.changed', { theme: t(`settings.theme.${value}`) }), { type: 'success' });
      return;
    }

    if (action === 'toggle-animations') {
      store.setSetting('animations', !settings.animations);
      return;
    }

    if (action === 'set-density') {
      const value = actionBtn.getAttribute('data-value');
      if (value === settings.density) return;
      store.setSetting('density', value);
      return;
    }

    if (action === 'toggle-live') {
      const next = !settings.liveMode;
      store.setSetting('liveMode', next);
      if (!next) toast(t('settings.ai.liveDisabled'), { type: 'info' });
      else if (store.savedKeyCount() > 0) toast(t('settings.ai.liveEnabled'), { type: 'success' });
      else toast(t('settings.ai.liveEnabledNoKey'), { type: 'warning' });
      return;
    }

    if (action === 'set-default-provider') {
      const provider = getProvider(actionBtn.getAttribute('data-value'));
      if (!provider || provider.id === settings.defaultProvider) return;
      store.setDefaultProvider(provider.id);
      toast(t('models.defaultToast', { provider: provider.name }), { type: 'success' });
      return;
    }

    if (action === 'toggle-key-vis') {
      const providerId = actionBtn.getAttribute('data-provider');
      const input = root?.querySelector(`[data-key-input="${providerId}"]`);
      if (!input) return;
      const reveal = !state.revealed.has(providerId);
      if (reveal) state.revealed.add(providerId);
      else state.revealed.delete(providerId);
      input.type = reveal ? 'text' : 'password';
      const label = reveal ? t('settings.ai.hideKey') : t('settings.ai.showKey');
      actionBtn.innerHTML = icon(reveal ? 'eyeOff' : 'eye', '', 17);
      actionBtn.setAttribute('aria-label', label);
      actionBtn.title = label;
      input.focus({ preventScroll: true });
      return;
    }

    if (action === 'save-key') {
      const provider = getProvider(actionBtn.getAttribute('data-provider'));
      if (provider) saveKey(provider);
      return;
    }

    if (action === 'remove-key') {
      const provider = getProvider(actionBtn.getAttribute('data-provider'));
      if (!provider) return;
      const removed = store.removeApiKey(provider.id);
      if (removed) {
        state.revealed.delete(provider.id);
        toast(t('settings.ai.keyRemoved', { provider: provider.name }), { type: 'success' });
      }
      return;
    }

    if (action === 'test-key') {
      const provider = getProvider(actionBtn.getAttribute('data-provider'));
      if (provider) testKey(provider);
      return;
    }

    if (action === 'export-data') {
      exportData();
      return;
    }

    if (action === 'import-data') {
      els.file?.click();
      return;
    }

    if (action === 'reset-data') {
      handleReset();
    }
  }

  function onInput(event) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.dataset.preview) {
      const key = target.dataset.preview;
      const value = Number(target.value);
      if (!Number.isFinite(value)) return;
      app.previewSettings({ [key]: value });
      if (key === 'fontSize' && els.fontOutput) {
        els.fontOutput.textContent = t('settings.appearance.fontValue', { value: formatNumber(value) });
      } else if (key === 'glass' && els.glassOutput) {
        els.glassOutput.textContent = percentLabel(value);
      }
      return;
    }

    if (target.dataset.keyInput) {
      target.removeAttribute('aria-invalid');
    }
  }

  function onChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.id === 'importFile') {
      const file = target.files?.[0];
      target.value = '';
      if (file) handleImportFile(file);
      return;
    }

    if (target.dataset.preview) {
      const key = target.dataset.preview;
      const value = Number(target.value);
      if (!Number.isFinite(value)) return;
      const current = store.getSettings()[key];
      app.previewSettings({ [key]: value });
      if (value !== current) store.setSetting(key, value);
    }
  }

  function onKeydown(event) {
    const target = event.target;
    if (event.key === 'Enter' && target instanceof HTMLInputElement && target.dataset.keyInput) {
      event.preventDefault();
      const provider = getProvider(target.dataset.keyInput);
      if (provider) saveKey(provider);
    }
  }

  /* ── Lifecycle ───────────────────────────────────────────────────── */

  function mount(container) {
    root = container;
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    root.addEventListener('keydown', onKeydown);
    render();
  }

  function unmount() {
    if (!root) return;
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.removeEventListener('keydown', onKeydown);
    root = null;
    els = {};
  }

  function refresh() {
    if (root) render();
  }

  /** Open a specific tab (optionally focusing a provider's key row). */
  function open(tab = 'general', providerId = null) {
    if (TABS.some((item) => item.id === tab)) state.tab = tab;
    if (providerId && getProvider(providerId)) state.pendingProviderFocus = providerId;
    if (root) render();
  }

  function getActiveTab() {
    return state.tab;
  }

  return { mount, unmount, refresh, open, getActiveTab };
}
