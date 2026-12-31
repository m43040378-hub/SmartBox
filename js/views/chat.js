/**
 * SmartBox — Chat view.
 * Renders the welcome dashboard or the active thread, drives the composer,
 * runs demo streaming or live provider calls and finalizes messages into the store.
 */
import { t, formatNumber, formatTime } from '../i18n.js';
import * as store from '../store.js';
import { providers, getModelInfo, totalModelCount, getProvider } from '../providers/registry.js';
import { streamSimulated } from '../services/simulator.js';
import { icon } from '../core/icons.js';
import { logoMark, providerLogo } from '../core/brand.js';
import { escapeHTML, renderMarkdown, copyText, uid } from '../core/utils.js';
import { toast } from '../core/toast.js';

const SUGGESTIONS = [
  { id: 'ideas', icon: 'lightbulb' },
  { id: 'code', icon: 'code' },
  { id: 'write', icon: 'pen' },
  { id: 'plan', icon: 'calendar' }
];

function thinkingHtml() {
  return `<div class="thinking"><span class="thinking__dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${escapeHTML(t('chat.thinking'))}</span></div>`;
}

export function createChatView(app) {
  let root = null;
  let els = {};
  let rafId = 0;

  const state = {
    draft: '',
    phase: 'idle', // idle | thinking | streaming
    stream: null, // { convId, msgId, providerId, modelId, mode, text }
    controller: null,
    token: 0
  };

  /* ── Markup builders ─────────────────────────────────────────────── */

  function modeBadgeHtml(mode, extra = '') {
    if (mode === 'live') {
      return `<span class="mode-badge mode-badge--live">${icon('zap', '', 12)}<span>${escapeHTML(t('chat.liveBadge'))}</span></span>`;
    }
    return `<span class="mode-badge mode-badge--demo">${icon('sparkles', '', 12)}<span>${escapeHTML(t('chat.simulated'))}</span></span>`;
  }

  function modelChipHtml(providerId, modelId) {
    const info = getModelInfo(providerId, modelId);
    if (!info) return '';
    const { provider, model } = info;
    return `<span class="msg__model" title="${escapeHTML(`${provider.name} · ${model.name}`)}">${providerLogo(provider.id, 15)}<span>${escapeHTML(model.name)}</span></span>`;
  }

  function messageHtml(message, index, conversation) {
    const time = `<time class="msg__time" datetime="${new Date(message.createdAt).toISOString()}">${escapeHTML(formatTime(message.createdAt))}</time>`;
    const copyBtn = `<button type="button" class="msg-action" data-copy-message="${escapeHTML(message.id)}" title="${escapeHTML(t('chat.copyMessage'))}" aria-label="${escapeHTML(t('chat.copyMessage'))}">${icon('copy', '', 14)}<span>${escapeHTML(t('common.copy'))}</span></button>`;

    if (message.role === 'user') {
      const content = escapeHTML(message.content).replace(/\n/g, '<br>');
      return `<article class="msg msg--user" data-msg-id="${escapeHTML(message.id)}">
  <div class="msg__body">
    <header class="msg__meta"><span class="msg__author">${escapeHTML(t('chat.you'))}</span>${time}</header>
    <div class="msg__bubble"><div class="msg__content">${content}</div></div>
    <div class="msg__actions">${copyBtn}</div>
  </div>
  <div class="msg__avatar msg__avatar--user" aria-hidden="true">${icon('user', '', 18)}</div>
</article>`;
    }

    const isLast = index === conversation.messages.length - 1;
    const canRegenerate = isLast && state.phase === 'idle';
    const badges = [];
    if (message.error) {
      badges.push(`<span class="mode-badge mode-badge--error">${icon('alert', '', 12)}<span>${escapeHTML(t('common.error'))}</span></span>`);
    } else {
      badges.push(modeBadgeHtml(message.mode));
    }
    if (message.stopped) {
      badges.push(`<span class="mode-badge mode-badge--stopped">${icon('stop', '', 12)}<span>${escapeHTML(t('chat.stoppedBadge'))}</span></span>`);
    }
    const content = message.error
      ? `<div class="msg-error">${icon('alert', '', 18)}<p>${escapeHTML(message.content)}</p></div>`
      : renderMarkdown(message.content);
    const regenerateBtn = canRegenerate
      ? `<button type="button" class="msg-action" data-regenerate title="${escapeHTML(t('chat.regenerate'))}" aria-label="${escapeHTML(t('chat.regenerate'))}">${icon('refresh', '', 14)}<span>${escapeHTML(t('chat.regenerate'))}</span></button>`
      : '';

    return `<article class="msg msg--assistant${message.error ? ' msg--error' : ''}" data-msg-id="${escapeHTML(message.id)}">
  <div class="msg__avatar msg__avatar--assistant" aria-hidden="true">${logoMark(34)}</div>
  <div class="msg__body">
    <header class="msg__meta">
      <span class="msg__author">SmartBox</span>
      ${modelChipHtml(message.providerId, message.modelId)}
      ${badges.join('')}
      ${time}
    </header>
    <div class="msg__bubble"><div class="msg__content">${content}</div></div>
    <div class="msg__actions">${copyBtn}${regenerateBtn}</div>
  </div>
</article>`;
  }

  function streamingHtml(conversation) {
    if (state.phase === 'idle' || !state.stream || state.stream.convId !== conversation.id) return '';
    const s = state.stream;
    const info = getModelInfo(s.providerId, s.modelId);
    const body = s.text ? renderMarkdown(s.text) : thinkingHtml();
    const provider = info?.provider;
    const model = info?.model;
    const modelChip = provider && model
      ? `<span class="msg__model" title="${escapeHTML(`${provider.name} · ${model.name}`)}">${providerLogo(provider.id, 15)}<span>${escapeHTML(model.name)}</span></span>`
      : '';
    return `<article class="msg msg--assistant is-streaming" data-stream-bubble data-msg-id="${escapeHTML(s.msgId)}">
  <div class="msg__avatar msg__avatar--assistant" aria-hidden="true">${logoMark(34)}</div>
  <div class="msg__body">
    <header class="msg__meta">
      <span class="msg__author">SmartBox</span>
      ${modelChip}
      ${modeBadgeHtml(s.mode)}
      <span class="msg__time">${escapeHTML(t('chat.thinking'))}</span>
    </header>
    <div class="msg__bubble"><div class="msg__content" data-stream-body>${body}</div></div>
  </div>
</article>`;
  }

  function welcomeHtml() {
    const compat = providers.map((provider) => (
      `<span class="compat-item" title="${escapeHTML(provider.name)}">${providerLogo(provider.id, 17)}<span>${escapeHTML(provider.name)}</span></span>`
    )).join('');

    const cards = SUGGESTIONS.map(({ id, icon: iconName }) => `
      <button type="button" class="suggestion glass" data-suggestion="${id}">
        <span class="suggestion__icon" aria-hidden="true">${icon(iconName, '', 19)}</span>
        <span class="suggestion__text">
          <strong>${escapeHTML(t(`chat.suggestion.${id}.title`))}</strong>
          <span>${escapeHTML(t(`chat.suggestion.${id}.desc`))}</span>
        </span>
        <span class="suggestion__arrow" aria-hidden="true">${icon('arrowRight', '', 16)}</span>
      </button>`).join('');

    return `<div class="welcome">
  <section class="welcome-hero glass" aria-labelledby="welcomeTitle">
    <div class="welcome-hero__glow" aria-hidden="true"></div>
    <div class="welcome-hero__top">
      <span class="brand-pill">${logoMark(26)}<span class="brand-pill__name">SmartBox</span><span class="brand-pill__divider" aria-hidden="true"></span><span class="brand-pill__tag">${escapeHTML(t('app.tagline'))}</span></span>
    </div>
    <h2 class="welcome-hero__title" id="welcomeTitle">
      <span class="welcome-hero__hi">${escapeHTML(t('chat.greeting'))}</span>
      <span class="grad-text">${escapeHTML(t('chat.welcomeAccent'))}</span>
    </h2>
    <p class="welcome-hero__text">${escapeHTML(t('chat.welcomeSubtitle'))}</p>
    <div class="welcome-hero__meta">
      <span class="meta-pill">${icon('layers', '', 14)}<span>${escapeHTML(t('chat.welcomeBadge', { providers: formatNumber(providers.length), models: formatNumber(totalModelCount()) }))}</span></span>
    </div>
    <div class="welcome-hero__compat">
      <span class="compat-label">${escapeHTML(t('chat.compatible'))}</span>
      <div class="compat-logos">${compat}</div>
    </div>
  </section>
  <div class="suggestions-head">
    <h3>${icon('sparkles', '', 16)}<span>${escapeHTML(t('chat.suggestionsTitle'))}</span></h3>
  </div>
  <div class="suggestions">${cards}</div>
</div>`;
  }

  function composerHtml() {
    const selection = store.currentSelection();
    const provider = getProvider(selection.providerId) || providers[0];
    const model = provider.getModel(selection.modelId) || provider.defaultModel;
    const live = store.isLiveFor(provider.id);
    const hasKey = store.hasApiKey(provider.id);
    const pillLabel = live
      ? t('chat.liveNote', { provider: provider.name })
      : hasKey ? t('chat.keySavedDemo') : t('chat.demoNote');
    const note = live
      ? t('chat.liveNote', { provider: provider.name })
      : hasKey ? t('chat.keyDemoNote') : t('chat.demoNote');
    const busy = state.phase !== 'idle';

    return `<div class="composer-dock">
  <form class="composer glass" id="composerForm" autocomplete="off" novalidate>
    <div class="composer__top">
      <button type="button" class="model-chip" data-action="open-picker" aria-haspopup="dialog" title="${escapeHTML(t('picker.title'))}">
        ${providerLogo(provider.id, 22)}
        <span class="model-chip__text">
          <span class="model-chip__provider">${escapeHTML(provider.name)}</span>
          <span class="model-chip__model" dir="ltr">${escapeHTML(model.name)}</span>
        </span>
        ${icon('chevronDown', 'model-chip__caret', 16)}
      </button>
      <span class="mode-pill mode-pill--${live ? 'live' : 'demo'}" title="${escapeHTML(note)}">
        ${icon(live ? 'zap' : 'sparkles', '', 13)}<span>${escapeHTML(pillLabel)}</span>
      </span>
    </div>
    <div class="composer__input">
      <button type="button" class="icon-btn composer__attach" data-action="attach" title="${escapeHTML(t('chat.attachSoon'))}" aria-label="${escapeHTML(t('chat.attach'))}">${icon('paperclip', '', 18)}</button>
      <textarea id="chatInput" class="composer__textarea" name="message" rows="1" maxlength="6000" placeholder="${escapeHTML(t('chat.composerPlaceholder'))}" aria-label="${escapeHTML(t('chat.composerPlaceholder'))}"${busy ? ' disabled' : ''}>${escapeHTML(state.draft)}</textarea>
      <button type="submit" id="sendBtn" class="send-btn" aria-label="${escapeHTML(t('chat.send'))}" title="${escapeHTML(t('chat.send'))}">${icon('send', '', 19)}</button>
    </div>
    <div class="composer__foot">
      <span class="composer__note">${icon(live ? 'shield' : 'sparkles', '', 13)}<span>${escapeHTML(note)}</span></span>
      <span class="composer__keys">${escapeHTML(t('chat.composerHint'))}</span>
    </div>
  </form>
</div>`;
  }

  /* ── Rendering ───────────────────────────────────────────────────── */

  function isNearBottom(threshold = 140) {
    const sc = els.scroll;
    if (!sc) return true;
    return sc.scrollHeight - sc.scrollTop - sc.clientHeight <= threshold;
  }

  function scrollToBottom(smooth = false) {
    const sc = els.scroll;
    if (!sc) return;
    try {
      sc.scrollTo({ top: sc.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    } catch (_error) {
      sc.scrollTop = sc.scrollHeight;
    }
  }

  function autosize() {
    const ta = els.textarea;
    if (!ta) return;
    ta.style.height = 'auto';
    const next = Math.min(ta.scrollHeight || 48, 172);
    ta.style.height = `${Math.max(44, next)}px`;
  }

  function cacheEls() {
    els = {
      scroll: root.querySelector('.chat-scroll'),
      textarea: root.querySelector('#chatInput'),
      sendBtn: root.querySelector('#sendBtn')
    };
  }

  function syncComposer() {
    if (!els.textarea || !els.sendBtn) return;
    const busy = state.phase !== 'idle';
    els.textarea.disabled = busy;
    if (busy) els.sendBtn.disabled = false;
    else els.sendBtn.disabled = !els.textarea.value.trim();
    els.sendBtn.classList.toggle('send-btn--stop', busy);
    els.sendBtn.innerHTML = icon(busy ? 'stop' : 'send', '', 19);
    const label = busy ? t('chat.stop') : t('chat.send');
    els.sendBtn.setAttribute('aria-label', label);
    els.sendBtn.title = label;
  }

  function render() {
    if (!root) return;
    const stick = !els.scroll || isNearBottom();
    const prevTop = els.scroll ? els.scroll.scrollTop : 0;

    const active = document.activeElement;
    const focusId = active && root.contains(active) && active.id ? active.id : '';
    let selStart = null;
    let selEnd = null;
    if (focusId === 'chatInput' && els.textarea && !els.textarea.disabled) {
      selStart = els.textarea.selectionStart;
      selEnd = els.textarea.selectionEnd;
    }

    const conversation = store.getActiveConversation();
    const showThread = Boolean(conversation && conversation.messages.length);
    const thread = showThread
      ? `<div class="thread" role="log" aria-label="${escapeHTML(t('chat.threadLabel'))}">${conversation.messages.map((message, index) => messageHtml(message, index, conversation)).join('')}${streamingHtml(conversation)}</div>`
      : welcomeHtml();

    root.innerHTML = `<div class="chat-scroll" id="chatScroll" tabindex="-1">
  <div class="chat-inner ${showThread ? 'chat-inner--thread' : 'chat-inner--welcome'}">${thread}</div>
</div>
${composerHtml()}`;

    cacheEls();
    syncComposer();
    autosize();

    if (els.scroll) els.scroll.scrollTop = stick ? els.scroll.scrollHeight : prevTop;

    if (focusId) {
      const node = document.getElementById(focusId);
      if (node && root.contains(node) && !node.disabled) {
        node.focus({ preventScroll: true });
        if (focusId === 'chatInput' && selStart !== null) {
          try {
            node.setSelectionRange(selStart, selEnd);
          } catch (_error) {
            // Ignore selection restore issues.
          }
        }
      }
    }
  }

  function paintStream() {
    if (!root || !state.stream) return;
    const body = root.querySelector('[data-stream-body]');
    if (!body) return;
    body.innerHTML = state.stream.text ? renderMarkdown(state.stream.text) : thinkingHtml();
    if (isNearBottom(180)) scrollToBottom(false);
  }

  function schedulePaint() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      paintStream();
    });
  }

  function cancelPaint() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ── Generation ──────────────────────────────────────────────────── */

  function describeError(error) {
    if (error?.code === 'network' || error instanceof TypeError) return t('chat.errorNetwork');
    if (error?.code === 'empty') return t('chat.errorEmpty');
    if (error?.code === 'http') return t('chat.errorApi', { message: error.detail || error.message || '' });
    return t('chat.errorGeneric');
  }

  async function runAssistant({ conversation, provider, model, live, prompt, assistantMsgId }) {
    const token = ++state.token;
    const controller = new AbortController();
    state.controller = controller;
    let text = '';

    const handleDelta = (chunk) => {
      if (!chunk) return;
      text += chunk;
      if (token !== state.token || !state.stream) return;
      if (state.phase !== 'streaming') state.phase = 'streaming';
      state.stream.text = text;
      schedulePaint();
    };

    const finalize = (extra = {}) => ({
      id: assistantMsgId,
      role: 'assistant',
      content: text,
      createdAt: Date.now(),
      providerId: provider.id,
      modelId: model.id,
      mode: live ? 'live' : 'demo',
      ...extra
    });

    const resetIfCurrent = () => {
      if (token !== state.token) return false;
      cancelPaint();
      state.phase = 'idle';
      state.stream = null;
      state.controller = null;
      return true;
    };

    try {
      if (live) {
        const apiKey = store.getSettings().apiKeys[provider.id] || '';
        await provider.streamChat({
          apiKey,
          modelId: model.id,
          messages: [...conversation.messages],
          signal: controller.signal,
          onDelta: handleDelta
        });
      } else {
        await streamSimulated({
          prompt,
          language: store.getSettings().language,
          signal: controller.signal,
          onPhase: (phase) => {
            if (token !== state.token) return;
            if (phase === 'thinking') state.phase = 'thinking';
            if (phase === 'streaming' && state.phase !== 'streaming') {
              state.phase = 'streaming';
              if (state.stream) state.stream.text = state.stream.text || '';
            }
          },
          onDelta: handleDelta
        });
      }

      const current = resetIfCurrent();
      if (!text.trim()) {
        throw Object.assign(new Error('empty'), { code: 'empty' });
      }
      store.appendMessage(conversation.id, finalize());
      if (current) {
        requestAnimationFrame(() => {
          scrollToBottom(false);
          focusComposer();
        });
      }
    } catch (error) {
      cancelPaint();
      if (error?.name === 'AbortError') {
        const partial = text.trim();
        if (token === state.token) {
          state.phase = 'idle';
          state.stream = null;
          state.controller = null;
          store.appendMessage(conversation.id, finalize({ content: partial || t('chat.stopped'), stopped: true }));
          toast(t('chat.stopped'), { type: 'info' });
          if (root) requestAnimationFrame(() => focusComposer());
        } else if (partial) {
          // Cancelled because the user moved on — keep whatever was generated so far.
          store.appendMessage(conversation.id, finalize({ content: partial, stopped: true }));
        }
        return;
      }

      const message = describeError(error);
      if (token === state.token) {
        state.phase = 'idle';
        state.stream = null;
        state.controller = null;
      }
      store.appendMessage(conversation.id, finalize({ content: message, error: true }));
      if (token === state.token && root) {
        requestAnimationFrame(() => scrollToBottom(false));
      }
    }
  }

  function handleSend(rawText) {
    if (state.phase !== 'idle') return;
    const content = String(rawText ?? '').trim();
    if (!content) return;

    let conversation = store.getActiveConversation();
    const selection = store.currentSelection();
    const provider = getProvider(selection.providerId) || providers[0];
    const model = provider.getModel(selection.modelId) || provider.defaultModel;
    const live = store.isLiveFor(provider.id);
    const assistantMsgId = uid('m');

    state.draft = '';
    state.phase = 'thinking';
    state.stream = {
      convId: conversation ? conversation.id : null,
      msgId: assistantMsgId,
      providerId: provider.id,
      modelId: model.id,
      mode: live ? 'live' : 'demo',
      text: ''
    };

    if (!conversation) {
      conversation = store.createConversation(provider.id, model.id, { emit: false });
      state.stream.convId = conversation.id;
    }
    store.appendMessage(conversation.id, {
      role: 'user',
      content,
      providerId: provider.id,
      modelId: model.id
    });

    if (root) {
      requestAnimationFrame(() => scrollToBottom(false));
    }
    runAssistant({ conversation, provider, model, live, prompt: content, assistantMsgId });
  }

  function regenerate() {
    if (state.phase !== 'idle') return;
    const conversation = store.getActiveConversation();
    if (!conversation || !conversation.messages.length) return;
    const last = conversation.messages[conversation.messages.length - 1];
    if (last.role !== 'assistant') return;
    let userMessage = null;
    for (let i = conversation.messages.length - 1; i >= 0; i -= 1) {
      if (conversation.messages[i].role === 'user') {
        userMessage = conversation.messages[i];
        break;
      }
    }
    if (!userMessage) return;

    const selection = store.currentSelection();
    const provider = getProvider(selection.providerId) || providers[0];
    const model = provider.getModel(selection.modelId) || provider.defaultModel;
    const live = store.isLiveFor(provider.id);
    const assistantMsgId = uid('m');

    state.phase = 'thinking';
    state.stream = {
      convId: conversation.id,
      msgId: assistantMsgId,
      providerId: provider.id,
      modelId: model.id,
      mode: live ? 'live' : 'demo',
      text: ''
    };
    store.removeMessage(conversation.id, last.id);
    toast(t('chat.regenerateToast'), { type: 'info' });
    runAssistant({ conversation, provider, model, live, prompt: userMessage.content, assistantMsgId });
  }

  function stopGeneration() {
    if (state.phase === 'idle') return;
    state.controller?.abort();
  }

  /** Cancel any in-flight generation because the conversation is changing. */
  function abortForLeave() {
    if (state.phase === 'idle' && !state.stream) return;
    state.token += 1;
    state.phase = 'idle';
    state.stream = null;
    cancelPaint();
    const controller = state.controller;
    state.controller = null;
    try {
      controller?.abort();
    } catch (_error) {
      // Ignore abort errors.
    }
  }

  function refresh() {
    if (state.phase !== 'idle' && state.stream && !store.getConversation(state.stream.convId)) {
      abortForLeave();
    }
    if (root) render();
  }

  function focusComposer() {
    if (!root || !els.textarea || els.textarea.disabled) return;
    els.textarea.focus({ preventScroll: true });
    const len = els.textarea.value.length;
    try {
      els.textarea.setSelectionRange(len, len);
    } catch (_error) {
      // Ignore selection errors.
    }
  }

  /* ── Events ──────────────────────────────────────────────────────── */

  function onClick(event) {
    const codeBtn = event.target.closest('[data-copy-code]');
    if (codeBtn) {
      const block = codeBtn.closest('.code-block');
      const code = block?.querySelector('code')?.textContent || '';
      copyText(code).then((ok) => {
        toast(ok ? t('common.copied') : t('common.copyFailed'), { type: ok ? 'success' : 'error' });
      });
      return;
    }

    const copyBtn = event.target.closest('[data-copy-message]');
    if (copyBtn) {
      const id = copyBtn.getAttribute('data-copy-message');
      const conversation = store.getActiveConversation();
      const message = conversation?.messages.find((item) => item.id === id);
      if (message) {
        copyText(message.content).then((ok) => {
          toast(ok ? t('chat.copiedToast') : t('common.copyFailed'), { type: ok ? 'success' : 'error' });
        });
      }
      return;
    }

    const regenBtn = event.target.closest('[data-regenerate]');
    if (regenBtn) {
      regenerate();
      return;
    }

    const suggestion = event.target.closest('[data-suggestion]');
    if (suggestion) {
      const id = suggestion.getAttribute('data-suggestion');
      handleSend(t(`chat.suggestion.${id}.prompt`));
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    if (action === 'open-picker') {
      app.openModelPicker();
    } else if (action === 'attach') {
      toast(t('chat.attachSoon'), { type: 'info' });
    }
  }

  function onInput(event) {
    if (event.target.id !== 'chatInput') return;
    state.draft = event.target.value;
    autosize();
    if (state.phase === 'idle' && els.sendBtn) {
      els.sendBtn.disabled = !els.textarea.value.trim();
    }
  }

  function onKeydown(event) {
    if (event.target.id === 'chatInput') {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (state.phase === 'idle') handleSend(state.draft);
        return;
      }
      if (event.key === 'Escape' && state.phase !== 'idle') {
        event.preventDefault();
        stopGeneration();
      }
    } else if (event.key === 'Escape' && state.phase !== 'idle') {
      if (!document.querySelector('.modal-backdrop.is-open')) stopGeneration();
    }
  }

  function onSubmit(event) {
    if (!event.target.closest('#composerForm')) return;
    event.preventDefault();
    if (state.phase !== 'idle') {
      stopGeneration();
      return;
    }
    handleSend(state.draft);
  }

  function mount(container) {
    root = container;
    els = {};
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKeydown);
    root.addEventListener('submit', onSubmit);
    render();
    requestAnimationFrame(() => scrollToBottom(false));
  }

  function unmount() {
    if (!root) return;
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('keydown', onKeydown);
    root.removeEventListener('submit', onSubmit);
    root = null;
    els = {};
    cancelPaint();
  }

  return {
    mount,
    unmount,
    refresh,
    abortForLeave,
    focusComposer,
    regenerate,
    stopGeneration,
    handleSend,
    debugState: () => ({ phase: state.phase, streamConvId: state.stream?.convId || null, textLength: state.stream?.text.length || 0 })
  };
}
