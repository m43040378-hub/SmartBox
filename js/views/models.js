/**
 * SmartBox — AI Models view.
 * Catalog of providers and models with filters, default-provider selection,
 * direct "chat with this provider" action and key management shortcuts.
 */
import { t, localize, formatNumber } from '../i18n.js';
import * as store from '../store.js';
import { providers, totalModelCount, getProvider } from '../providers/registry.js';
import { icon } from '../core/icons.js';
import { providerLogo } from '../core/brand.js';
import { escapeHTML } from '../core/utils.js';
import { toast } from '../core/toast.js';

const FILTERS = ['all', 'key', 'nokey'];

export function createModelsView(app) {
  let root = null;
  let els = {};
  const state = { filter: 'all', query: '' };

  function providerMatches(provider, selected) {
    const hasKey = store.hasApiKey(provider.id);
    if (state.filter === 'key' && !hasKey) return false;
    if (state.filter === 'nokey' && hasKey) return false;
    if (!selected) return true;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      provider.name,
      provider.id,
      localize(provider.desc),
      ...provider.models.flatMap((model) => [model.name, model.id, localize(model.desc), ...(model.tags || []).map((tag) => t(`tag.${tag}`))])
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  }

  function modelCardHtml(provider, model, current) {
    const isCurrent = current.providerId === provider.id && current.modelId === model.id;
    const tags = (model.tags || []).map((tag) => `<span class="tag">${escapeHTML(t(`tag.${tag}`))}</span>`).join('');
    return `<div class="model-card${isCurrent ? ' is-current' : ''}">
      <div class="model-card__top">
        <strong class="model-card__name" dir="ltr" title="${escapeHTML(model.id)}">${escapeHTML(model.name)}</strong>
        ${isCurrent ? `<span class="badge badge--accent">${icon('check', '', 12)}<span>${escapeHTML(t('picker.current'))}</span></span>` : ''}
      </div>
      <p class="model-card__desc">${escapeHTML(localize(model.desc))}</p>
      ${tags ? `<div class="model-card__tags">${tags}</div>` : ''}
    </div>`;
  }

  function providerCardHtml(provider, current) {
    const hasKey = store.hasApiKey(provider.id);
    const isDefault = store.getSettings().defaultProvider === provider.id;
    const models = provider.models.map((model) => modelCardHtml(provider, model, current)).join('');
    return `<article class="provider-card glass" data-provider="${provider.id}">
      <header class="provider-card__head">
        <div class="provider-card__identity">
          <span class="provider-card__logo">${providerLogo(provider.id, 30)}</span>
          <div class="provider-card__titles">
            <h3 class="provider-card__name" dir="ltr">${escapeHTML(provider.name)}</h3>
            <p class="provider-card__desc">${escapeHTML(localize(provider.desc))}</p>
          </div>
        </div>
        <div class="provider-card__badges">
          ${isDefault ? `<span class="badge badge--accent">${icon('star', '', 12)}<span>${escapeHTML(t('models.defaultBadge'))}</span></span>` : ''}
          ${hasKey
    ? `<span class="badge badge--success">${icon('key', '', 12)}<span>${escapeHTML(t('picker.keySaved'))}</span></span>`
    : `<span class="badge badge--muted">${icon('lock', '', 12)}<span>${escapeHTML(t('picker.keyMissing'))}</span></span>`}
        </div>
      </header>
      <div class="provider-card__meta">
        <span class="endpoint"><span class="endpoint__label">${escapeHTML(t('models.endpoint'))}</span><code dir="ltr">${escapeHTML(provider.endpoint)}</code></span>
        ${provider.docsUrl ? `<a class="text-link" href="${escapeHTML(provider.docsUrl)}" target="_blank" rel="noopener noreferrer">${icon('external', '', 13)}<span>${escapeHTML(t('settings.ai.getKey'))}</span></a>` : ''}
      </div>
      <div class="provider-models">
        <div class="provider-models__head"><span>${escapeHTML(t('models.modelsHeading'))}</span><span class="count-pill">${escapeHTML(formatNumber(provider.models.length))}</span></div>
        <div class="model-grid">${models}</div>
      </div>
      <footer class="provider-card__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-action="manage-key" data-provider="${provider.id}">${icon('key', '', 15)}<span>${escapeHTML(t('models.manageKey'))}</span></button>
        <button type="button" class="btn btn--primary btn--sm" data-action="use-provider" data-provider="${provider.id}">${icon('chat', '', 15)}<span>${escapeHTML(t('models.useModel'))}</span></button>
      </footer>
    </article>`;
  }

  function listHtml() {
    const current = store.currentSelection();
    const q = state.query.trim().toLowerCase();
    const selected = Boolean(q);
    const visible = providers.filter((provider) => providerMatches(provider, selected));
    if (!visible.length) {
      return `<div class="empty-state glass">
        <span class="empty-state__icon">${icon('search', '', 26)}</span>
        <h3>${escapeHTML(t('models.emptyFilter'))}</h3>
        <button type="button" class="btn btn--ghost btn--sm" data-action="reset-filter">${icon('refresh', '', 15)}<span>${escapeHTML(t('common.clear'))}</span></button>
      </div>`;
    }
    return visible.map((provider) => providerCardHtml(provider, current)).join('');
  }

  function statsHtml() {
    const saved = store.savedKeyCount();
    const settings = store.getSettings();
    const effectiveLive = settings.liveMode && saved > 0;
    const stats = [
      { icon: 'layers', label: t('models.statProviders'), value: formatNumber(providers.length), tone: 'violet' },
      { icon: 'sparkles', label: t('models.statModels'), value: formatNumber(totalModelCount()), tone: 'cyan' },
      { icon: 'key', label: t('models.statKeys'), value: `${formatNumber(saved)} / ${formatNumber(providers.length)}`, tone: 'emerald' },
      {
        icon: effectiveLive ? 'zap' : 'sparkles',
        label: t('models.statMode'),
        value: effectiveLive ? t('common.liveShort') : t('common.demoShort'),
        tone: effectiveLive ? 'emerald' : 'amber'
      }
    ];
    return stats.map((stat) => `<div class="stat-card glass stat-card--${stat.tone}">
      <span class="stat-card__icon">${icon(stat.icon, '', 20)}</span>
      <div class="stat-card__text"><span class="stat-card__label">${escapeHTML(stat.label)}</span><strong class="stat-card__value">${escapeHTML(stat.value)}</strong></div>
    </div>`).join('');
  }

  function archHtml() {
    const items = [1, 2, 3].map((i) => `<li class="arch-item">
      <span class="arch-item__icon">${icon(['code', 'zap', 'shield'][i - 1], '', 16)}</span>
      <div><strong>${escapeHTML(t(`models.arch${i}Title`))}</strong><p>${escapeHTML(t(`models.arch${i}Text`))}</p></div>
    </li>`).join('');
    const roadmap = [1, 2, 3].map((i) => `<li>${icon('clock', '', 14)}<span>${escapeHTML(t(`models.roadmap${i}`))}</span><span class="badge badge--muted">${escapeHTML(t('common.soon'))}</span></li>`).join('');
    return `<section class="arch-card glass">
      <div class="arch-card__intro">
        <span class="section-icon">${icon('plug', '', 20)}</span>
        <div><h3>${escapeHTML(t('models.archTitle'))}</h3><p>${escapeHTML(t('models.archDesc'))}</p></div>
      </div>
      <ul class="arch-list">${items}</ul>
    </section>
    <section class="roadmap-card glass">
      <h3>${icon('route', '', 17)}<span>${escapeHTML(t('models.roadmapTitle'))}</span></h3>
      <ul class="roadmap-list">${roadmap}</ul>
      <p class="roadmap-note">${escapeHTML(t('models.roadmapNote'))}</p>
    </section>`;
  }

  function render() {
    if (!root) return;
    const hadSearchFocus = document.activeElement?.id === 'modelsSearch';
    const selectionStart = hadSearchFocus ? els.search?.selectionStart : null;
    const activeFilter = state.filter;
    const counts = {
      all: providers.length,
      key: providers.filter((p) => store.hasApiKey(p.id)).length,
      nokey: providers.filter((p) => !store.hasApiKey(p.id)).length
    };

    root.innerHTML = `<div class="page models-page">
      <div class="stat-grid">${statsHtml()}</div>
      <section class="toolbar glass" aria-label="${escapeHTML(t('common.search'))}">
        <label class="search-field" for="modelsSearch">
          ${icon('search', '', 17)}
          <input id="modelsSearch" type="search" inputmode="search" autocomplete="off" placeholder="${escapeHTML(t('picker.search'))}" value="${escapeHTML(state.query)}" aria-label="${escapeHTML(t('picker.search'))}">
        </label>
        <div class="filter-chips" role="tablist" aria-label="${escapeHTML(t('models.filterAll'))}">
          ${FILTERS.map((filter) => `<button type="button" class="chip${state.filter === filter ? ' is-active' : ''}" role="tab" aria-selected="${state.filter === filter}" data-filter="${filter}">
            ${escapeHTML(t(filter === 'all' ? 'models.filterAll' : filter === 'key' ? 'models.filterKey' : 'models.filterNoKey'))}
            <span class="chip__count">${escapeHTML(formatNumber(counts[filter]))}</span>
          </button>`).join('')}
        </div>
      </section>
      <div class="provider-list" id="providerList">${listHtml()}</div>
      <div class="info-grid">${archHtml()}</div>
    </div>`;

    els = {
      list: root.querySelector('#providerList'),
      search: root.querySelector('#modelsSearch')
    };

    if (hadSearchFocus && els.search) {
      els.search.focus({ preventScroll: true });
      if (selectionStart != null) {
        try {
          els.search.setSelectionRange(selectionStart, selectionStart);
        } catch (_error) {
          // Ignore.
        }
      }
    }
    void activeFilter;
  }

  function renderList() {
    if (!els.list) return;
    els.list.innerHTML = listHtml();
  }

  function syncFilterChips() {
    root.querySelectorAll('[data-filter]').forEach((chip) => {
      const active = chip.getAttribute('data-filter') === state.filter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', String(active));
    });
  }

  function onClick(event) {
    const filterBtn = event.target.closest('[data-filter]');
    if (filterBtn) {
      state.filter = filterBtn.getAttribute('data-filter');
      syncFilterChips();
      renderList();
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    const providerId = actionBtn.getAttribute('data-provider');

    if (action === 'reset-filter') {
      state.filter = 'all';
      state.query = '';
      if (els.search) els.search.value = '';
      render();
      renderList();
      return;
    }

    if (action === 'manage-key') {
      app.openSettings('ai', providerId);
      return;
    }

    if (action === 'use-provider') {
      const provider = getProvider(providerId);
      if (!provider) return;
      app.startChatWith(provider.id, provider.defaultModel.id);
    }
  }

  function onInput(event) {
    if (event.target.id !== 'modelsSearch') return;
    state.query = event.target.value;
    renderList();
  }

  function mount(container) {
    root = container;
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    render();
  }

  function unmount() {
    if (!root) return;
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root = null;
    els = {};
  }

  function refresh() {
    if (root) render();
  }

  function setFilter(filter) {
    if (!FILTERS.includes(filter)) return;
    state.filter = filter;
    if (root) {
      syncFilterChips();
      renderList();
    }
  }

  return { mount, unmount, refresh, setFilter, toastDefault: (provider) => toast(t('models.defaultToast', { provider: provider.name }), { type: 'success' }) };
}
