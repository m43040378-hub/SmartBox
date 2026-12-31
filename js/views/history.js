/**
 * SmartBox — History view.
 * Browse, search, filter, rename, reopen and delete locally saved conversations.
 */
import { t, formatNumber, relativeTime } from '../i18n.js';
import * as store from '../store.js';
import { providers, getModelInfo, getProvider } from '../providers/registry.js';
import { icon } from '../core/icons.js';
import { logoMark, providerLogo } from '../core/brand.js';
import { escapeHTML, stripMarkdown, truncate } from '../core/utils.js';
import { toast } from '../core/toast.js';
import { openModal, confirmDialog } from '../core/modal.js';

export function createHistoryView(app) {
  let root = null;
  let els = {};
  const state = { query: '', provider: 'all' };

  function conversationTitle(conversation) {
    return conversation.title || t('sidebar.newChat');
  }

  function matches(conversation) {
    if (state.provider !== 'all' && conversation.providerId !== state.provider) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    if (conversationTitle(conversation).toLowerCase().includes(q)) return true;
    return conversation.messages.some((message) => String(message.content || '').toLowerCase().includes(q));
  }

  function previewOf(conversation) {
    const last = conversation.messages[conversation.messages.length - 1];
    if (!last) return t('history.noMessages');
    const clean = stripMarkdown(last.content).replace(/\s+/g, ' ').trim();
    const speaker = last.role === 'assistant' ? 'SmartBox' : t('chat.you');
    return `${speaker}: ${truncate(clean || t('history.noMessages'), 120)}`;
  }

  function cardHtml(conversation) {
    const info = getModelInfo(conversation.providerId, conversation.modelId);
    const provider = info?.provider || getProvider(conversation.providerId);
    const model = info?.model || provider?.defaultModel;
    const isActive = store.getState().activeConversationId === conversation.id;
    const modelLabel = provider && model ? `${provider.name} · ${model.name}` : '';
    return `<article class="history-card glass${isActive ? ' is-active' : ''}" data-conversation="${escapeHTML(conversation.id)}">
      <button type="button" class="history-card__main" data-action="open" data-id="${escapeHTML(conversation.id)}" aria-label="${escapeHTML(`${t('common.open')}: ${conversationTitle(conversation)}`)}">
        <span class="history-card__mark" aria-hidden="true">${info ? providerLogo(conversation.providerId, 22) : logoMark(34)}</span>
        <span class="history-card__body">
          <span class="history-card__top">
            <strong class="history-card__title" dir="auto">${escapeHTML(conversationTitle(conversation))}</strong>
            ${isActive ? `<span class="badge badge--accent">${icon('message', '', 11)}<span>${escapeHTML(t('history.openBadge'))}</span></span>` : ''}
          </span>
          <span class="history-card__preview" dir="auto">${escapeHTML(previewOf(conversation))}</span>
          <span class="history-card__meta">
            <span class="meta-item" title="${escapeHTML(modelLabel)}">${modelLabel ? `<span class="meta-model" dir="ltr">${escapeHTML(model.name)}</span>` : '—'}</span>
            <span class="meta-item">${icon('message', '', 13)}<span>${escapeHTML(t('history.messages', { count: formatNumber(conversation.messages.length) }))}</span></span>
            <span class="meta-item">${icon('clock', '', 13)}<span>${escapeHTML(t('history.updated', { time: relativeTime(conversation.updatedAt) }))}</span></span>
          </span>
        </span>
      </button>
      <div class="history-card__actions">
        <button type="button" class="icon-btn" data-action="rename" data-id="${escapeHTML(conversation.id)}" title="${escapeHTML(t('history.rename'))}" aria-label="${escapeHTML(t('history.rename'))}">${icon('edit', '', 16)}</button>
        <button type="button" class="icon-btn icon-btn--danger" data-action="delete" data-id="${escapeHTML(conversation.id)}" title="${escapeHTML(t('history.delete'))}" aria-label="${escapeHTML(t('history.delete'))}">${icon('trash', '', 16)}</button>
      </div>
    </article>`;
  }

  function listHtml(visible, total) {
    if (!total) {
      return `<div class="empty-state glass">
        <span class="empty-state__icon">${icon('history', '', 28)}</span>
        <h3>${escapeHTML(t('history.emptyTitle'))}</h3>
        <p>${escapeHTML(t('history.emptySub'))}</p>
        <button type="button" class="btn btn--primary" data-action="start-chat">${icon('plus', '', 16)}<span>${escapeHTML(t('history.startChat'))}</span></button>
      </div>`;
    }
    if (!visible.length) {
      return `<div class="empty-state glass">
        <span class="empty-state__icon">${icon('search', '', 28)}</span>
        <h3>${escapeHTML(t('history.noResults'))}</h3>
        <p>${escapeHTML(t('history.noResultsSub'))}</p>
        <button type="button" class="btn btn--ghost btn--sm" data-action="reset-filters">${icon('refresh', '', 15)}<span>${escapeHTML(t('common.clear'))}</span></button>
      </div>`;
    }
    return visible.map(cardHtml).join('');
  }

  function render() {
    if (!root) return;
    const all = store.sortedConversations();
    const visible = all.filter(matches);
    const activeEl = document.activeElement;
    const restoreId = activeEl && root.contains(activeEl) && activeEl.id ? activeEl.id : '';
    const selStart = restoreId === 'historySearch' && els.search ? els.search.selectionStart : null;

    root.innerHTML = `<div class="page history-page">
      <section class="toolbar glass history-toolbar">
        <label class="search-field" for="historySearch">
          ${icon('search', '', 17)}
          <input id="historySearch" type="search" inputmode="search" autocomplete="off" placeholder="${escapeHTML(t('history.searchPlaceholder'))}" value="${escapeHTML(state.query)}" aria-label="${escapeHTML(t('history.searchPlaceholder'))}">
        </label>
        <div class="history-toolbar__controls">
          <label class="select-field" for="historyProvider">
            ${icon('layers', '', 15)}
            <select id="historyProvider" aria-label="${escapeHTML(t('history.selectedProvider'))}">
              <option value="all"${state.provider === 'all' ? ' selected' : ''}>${escapeHTML(t('history.allProviders'))}</option>
              ${providers.map((provider) => `<option value="${provider.id}"${state.provider === provider.id ? ' selected' : ''}>${escapeHTML(provider.name)}</option>`).join('')}
            </select>
            ${icon('chevronDown', 'select-field__caret', 15)}
          </label>
          <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-action="clear-all"${all.length ? '' : ' disabled'}>${icon('trash', '', 15)}<span>${escapeHTML(t('history.clearAll'))}</span></button>
        </div>
      </section>
      <div class="history-summary">
        <span class="history-summary__count">${escapeHTML(t('history.count', { count: formatNumber(visible.length) }))}</span>
        ${all.length && visible.length !== all.length ? `<span class="history-summary__total">${escapeHTML(formatNumber(all.length))}</span>` : ''}
      </div>
      <div class="history-list" id="historyList">${listHtml(visible, all.length)}</div>
    </div>`;

    els = {
      search: root.querySelector('#historySearch'),
      provider: root.querySelector('#historyProvider'),
      list: root.querySelector('#historyList'),
      count: root.querySelector('.history-summary__count'),
      summary: root.querySelector('.history-summary')
    };

    if (restoreId === 'historySearch' && els.search) {
      els.search.focus({ preventScroll: true });
      if (selStart != null) {
        try {
          els.search.setSelectionRange(selStart, selStart);
        } catch (_error) {
          // Ignore.
        }
      }
    }
  }

  function renderList() {
    if (!root || !els.list) return;
    const all = store.sortedConversations();
    const visible = all.filter(matches);
    els.list.innerHTML = listHtml(visible, all.length);
    if (els.count) {
      els.count.textContent = t('history.count', { count: formatNumber(visible.length) });
    }
    if (els.summary) {
      const total = els.summary.querySelector('.history-summary__total');
      if (total) total.remove();
      if (all.length && visible.length !== all.length) {
        const span = document.createElement('span');
        span.className = 'history-summary__total';
        span.textContent = formatNumber(all.length);
        els.summary.appendChild(span);
      }
    }
  }

  function openRenameDialog(conversation) {
    const body = document.createElement('form');
    body.className = 'form-stack';
    body.noValidate = true;

    const field = document.createElement('label');
    field.className = 'field';
    field.innerHTML = `<span class="field__label">${escapeHTML(t('history.renameLabel'))}</span>`;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'input';
    input.id = 'renameInput';
    input.maxLength = 80;
    input.autocomplete = 'off';
    input.value = conversation.title || conversationTitle(conversation);
    input.placeholder = t('history.renamePlaceholder');
    field.appendChild(input);

    const error = document.createElement('p');
    error.className = 'field__error';
    error.id = 'renameError';
    error.setAttribute('role', 'alert');
    error.hidden = true;
    field.appendChild(error);

    const actions = document.createElement('div');
    actions.className = 'form-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn--ghost';
    cancel.textContent = t('common.cancel');
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'btn btn--primary';
    save.innerHTML = `${icon('check', '', 16)}<span>${escapeHTML(t('history.renameSave'))}</span>`;
    actions.append(cancel, save);
    body.append(field, actions);

    const modal = openModal({ title: t('history.renameTitle'), body, size: 'sm' });

    cancel.addEventListener('click', () => modal.close());
    input.addEventListener('input', () => {
      error.hidden = true;
      input.removeAttribute('aria-invalid');
    });
    body.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) {
        error.textContent = t('history.renameEmpty');
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      store.renameConversation(conversation.id, value);
      modal.close();
      toast(t('history.renamedToast'), { type: 'success' });
    });

    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }

  async function handleDelete(conversation) {
    const ok = await confirmDialog({
      title: t('history.deleteConfirmTitle'),
      message: t('history.deleteConfirmBody', { title: conversationTitle(conversation) }),
      confirmLabel: t('history.confirmDelete'),
      cancelLabel: t('common.cancel'),
      tone: 'danger'
    });
    if (!ok) return;
    app.handleConversationRemoved?.(conversation.id);
    store.deleteConversation(conversation.id);
    toast(t('history.deletedToast'), { type: 'success' });
  }

  async function handleClearAll() {
    const count = store.getState().conversations.length;
    if (!count) return;
    const ok = await confirmDialog({
      title: t('history.clearConfirmTitle'),
      message: t('history.clearConfirmBody', { count: formatNumber(count) }),
      confirmLabel: t('history.confirmClear'),
      cancelLabel: t('common.cancel'),
      tone: 'danger'
    });
    if (!ok) return;
    app.handleConversationsCleared?.();
    store.clearConversations();
    toast(t('history.clearedToast'), { type: 'success' });
  }

  function onClick(event) {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    const id = actionBtn.getAttribute('data-id');

    if (action === 'start-chat') {
      app.requestNewChat();
      return;
    }
    if (action === 'reset-filters') {
      state.query = '';
      state.provider = 'all';
      render();
      return;
    }
    if (action === 'clear-all') {
      handleClearAll();
      return;
    }
    if (!id) return;

    const conversation = store.getConversation(id);
    if (!conversation) return;

    if (action === 'open') {
      app.openConversation(id);
    } else if (action === 'rename') {
      openRenameDialog(conversation);
    } else if (action === 'delete') {
      handleDelete(conversation);
    }
  }

  function onInput(event) {
    if (event.target.id !== 'historySearch') return;
    state.query = event.target.value;
    renderList();
  }

  function onChange(event) {
    if (event.target.id !== 'historyProvider') return;
    state.provider = event.target.value;
    renderList();
  }

  function mount(container) {
    root = container;
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    render();
  }

  function unmount() {
    if (!root) return;
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root = null;
    els = {};
  }

  function refresh() {
    if (root) render();
  }

  return { mount, unmount, refresh };
}
