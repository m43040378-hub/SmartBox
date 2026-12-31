/**
 * SmartBox — application state.
 * A tiny observable store persisted to LocalStorage: settings, API keys, conversations,
 * the active conversation and the pending model selection for a fresh chat.
 */
import { uid, stripMarkdown } from './core/utils.js';
import {
  providers,
  getProvider,
  getDefaultModel,
  isValidSelection,
  DEFAULT_PROVIDER_ID
} from './providers/registry.js';

export const STORAGE_KEY = 'smartbox.state.v1';
export const STATE_VERSION = 1;
export const THEMES = ['obsidian', 'midnight', 'daylight'];
export const LANGUAGES = ['fa', 'en'];
export const LIMITS = {
  fontSize: { min: 14, max: 20, default: 16 },
  glass: { min: 25, max: 100, default: 62 }
};

export function defaultSettings() {
  return {
    language: 'fa',
    theme: 'obsidian',
    fontSize: LIMITS.fontSize.default,
    glass: LIMITS.glass.default,
    animations: true,
    density: 'comfortable',
    defaultProvider: DEFAULT_PROVIDER_ID,
    liveMode: false,
    apiKeys: {}
  };
}

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function safeTimestamp(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

export function sanitizeSettings(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const settings = defaultSettings();
  settings.language = LANGUAGES.includes(source.language) ? source.language : settings.language;
  settings.theme = THEMES.includes(source.theme) ? source.theme : settings.theme;
  settings.fontSize = clamp(source.fontSize, LIMITS.fontSize.min, LIMITS.fontSize.max, LIMITS.fontSize.default);
  settings.glass = clamp(source.glass, LIMITS.glass.min, LIMITS.glass.max, LIMITS.glass.default);
  settings.animations = source.animations !== false;
  settings.density = source.density === 'compact' ? 'compact' : 'comfortable';
  settings.defaultProvider = getProvider(source.defaultProvider) ? source.defaultProvider : DEFAULT_PROVIDER_ID;
  settings.liveMode = source.liveMode === true;
  const keys = source.apiKeys && typeof source.apiKeys === 'object' ? source.apiKeys : {};
  for (const provider of providers) {
    const value = keys[provider.id];
    if (typeof value === 'string' && value.trim()) settings.apiKeys[provider.id] = value.trim();
  }
  return settings;
}

function resolveSelection(providerId, modelId, fallbackProviderId = DEFAULT_PROVIDER_ID) {
  const provider = getProvider(providerId) || getProvider(fallbackProviderId) || getProvider(DEFAULT_PROVIDER_ID);
  const model = provider.models.find((item) => item.id === modelId) || provider.defaultModel;
  return { providerId: provider.id, modelId: model.id };
}

function defaultSelectionFor(settings) {
  const provider = getProvider(settings.defaultProvider) || getProvider(DEFAULT_PROVIDER_ID);
  return { providerId: provider.id, modelId: provider.defaultModel.id };
}

function sanitizeMessage(raw, conversation, now) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.role !== 'user' && raw.role !== 'assistant') return null;
  const content = typeof raw.content === 'string' ? raw.content : '';
  const selection = resolveSelection(
    raw.providerId || conversation.providerId,
    raw.modelId || conversation.modelId,
    conversation.providerId
  );
  const message = {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('m'),
    role: raw.role,
    content,
    createdAt: safeTimestamp(raw.createdAt, now),
    providerId: selection.providerId,
    modelId: selection.modelId,
    mode: raw.mode === 'live' ? 'live' : 'demo'
  };
  if (raw.error === true) message.error = true;
  if (raw.stopped === true) message.stopped = true;
  return message;
}

function sanitizeConversation(raw, settings, now) {
  if (!raw || typeof raw !== 'object') return null;
  const selection = resolveSelection(raw.providerId, raw.modelId, settings.defaultProvider);
  const conversation = {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('c'),
    title: typeof raw.title === 'string' ? raw.title.trim().slice(0, 80) : '',
    providerId: selection.providerId,
    modelId: selection.modelId,
    createdAt: safeTimestamp(raw.createdAt, now),
    updatedAt: safeTimestamp(raw.updatedAt, now),
    messages: []
  };
  if (Array.isArray(raw.messages)) {
    for (const item of raw.messages) {
      const message = sanitizeMessage(item, conversation, now);
      if (message) conversation.messages.push(message);
    }
  }
  if (conversation.messages.length) {
    const last = conversation.messages[conversation.messages.length - 1];
    conversation.updatedAt = Math.max(conversation.updatedAt, last.createdAt);
  }
  return conversation;
}

function freshState() {
  const settings = defaultSettings();
  return {
    version: STATE_VERSION,
    settings,
    conversations: [],
    activeConversationId: null,
    composer: defaultSelectionFor(settings)
  };
}

function sanitizeState(raw) {
  const base = freshState();
  if (!raw || typeof raw !== 'object') return base;
  const settings = sanitizeSettings(raw.settings);
  const seen = new Set();
  const conversations = [];
  if (Array.isArray(raw.conversations)) {
    for (const item of raw.conversations) {
      const conversation = sanitizeConversation(item, settings, Date.now());
      if (conversation && !seen.has(conversation.id)) {
        seen.add(conversation.id);
        conversations.push(conversation);
      }
    }
  }
  const active = seen.has(raw.activeConversationId) ? raw.activeConversationId : null;
  const composer = raw.composer
    ? resolveSelection(raw.composer.providerId, raw.composer.modelId, settings.defaultProvider)
    : defaultSelectionFor(settings);
  return { version: STATE_VERSION, settings, conversations, activeConversationId: active, composer };
}

function readStorage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (_error) {
    return null;
  }
}

function writeStorage(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    return true;
  } catch (_error) {
    return false;
  }
}

let state = (() => {
  const raw = readStorage();
  if (!raw) return freshState();
  try {
    return sanitizeState(JSON.parse(raw));
  } catch (_error) {
    return freshState();
  }
})();

const listeners = new Set();

function persist() {
  writeStorage(JSON.stringify(state));
}

function emit() {
  persist();
  for (const listener of [...listeners]) {
    try {
      listener(state);
    } catch (error) {
      console.error('[SmartBox] store listener failed', error);
    }
  }
}

/* ── Queries ─────────────────────────────────────────────────────────── */

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSettings() {
  return state.settings;
}

export function getConversation(id = state.activeConversationId) {
  if (!id) return null;
  return state.conversations.find((conversation) => conversation.id === id) || null;
}

export function getActiveConversation() {
  return getConversation(state.activeConversationId);
}

export function sortedConversations() {
  return [...state.conversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function currentSelection() {
  const active = getActiveConversation();
  if (active) return { providerId: active.providerId, modelId: active.modelId };
  return { ...state.composer };
}

export function hasApiKey(providerId) {
  return Boolean(state.settings.apiKeys[providerId]);
}

export function savedKeyCount() {
  return providers.filter((provider) => hasApiKey(provider.id)).length;
}

/** Whether a provider/model pair would currently answer from a real API. */
export function isLiveFor(providerId) {
  const provider = getProvider(providerId);
  return Boolean(provider && provider.capabilities.live && state.settings.liveMode && hasApiKey(providerId));
}

export function deriveTitle(text) {
  const clean = stripMarkdown(String(text || '')).replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  return clean.length > 44 ? `${clean.slice(0, 44).trimEnd()}…` : clean;
}

/* ── Conversations ───────────────────────────────────────────────────── */

export function createConversation(providerId, modelId, { emit: shouldEmit = true } = {}) {
  const selection = resolveSelection(providerId, modelId, state.settings.defaultProvider);
  const now = Date.now();
  const conversation = {
    id: uid('c'),
    title: '',
    providerId: selection.providerId,
    modelId: selection.modelId,
    createdAt: now,
    updatedAt: now,
    messages: []
  };
  state.conversations.push(conversation);
  state.activeConversationId = conversation.id;
  if (shouldEmit) emit();
  return conversation;
}

export function setActiveConversation(id) {
  if (!getConversation(id)) return false;
  state.activeConversationId = id;
  emit();
  return true;
}

export function startNewChat() {
  const selection = currentSelection();
  state.activeConversationId = null;
  state.composer = { providerId: selection.providerId, modelId: selection.modelId };
  emit();
}

export function deleteConversation(id) {
  const index = state.conversations.findIndex((conversation) => conversation.id === id);
  if (index === -1) return false;
  const [removed] = state.conversations.splice(index, 1);
  if (state.activeConversationId === id) {
    const selection = currentSelection();
    state.activeConversationId = null;
    state.composer = { providerId: selection.providerId, modelId: selection.modelId };
  }
  emit();
  return Boolean(removed);
}

export function clearConversations() {
  if (!state.conversations.length) return false;
  const selection = currentSelection();
  state.conversations = [];
  state.activeConversationId = null;
  state.composer = { providerId: selection.providerId, modelId: selection.modelId };
  emit();
  return true;
}

export function renameConversation(id, title) {
  const conversation = getConversation(id);
  const clean = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!conversation || !clean) return false;
  conversation.title = clean;
  conversation.updatedAt = Date.now();
  emit();
  return true;
}

export function appendMessage(conversationId, message) {
  const conversation = getConversation(conversationId);
  if (!conversation) return null;
  const now = Date.now();
  const selection = resolveSelection(
    message.providerId || conversation.providerId,
    message.modelId || conversation.modelId,
    conversation.providerId
  );
  const entry = {
    id: message.id || uid('m'),
    role: message.role === 'assistant' ? 'assistant' : 'user',
    content: String(message.content || ''),
    createdAt: safeTimestamp(message.createdAt, now),
    providerId: selection.providerId,
    modelId: selection.modelId,
    mode: message.mode === 'live' ? 'live' : 'demo'
  };
  if (message.error === true) entry.error = true;
  if (message.stopped === true) entry.stopped = true;
  conversation.messages.push(entry);
  conversation.updatedAt = entry.createdAt;
  if (entry.role === 'user' && !conversation.title) {
    conversation.title = deriveTitle(entry.content);
  }
  emit();
  return entry;
}

export function updateMessage(conversationId, messageId, patch = {}, { touch = true } = {}) {
  const conversation = getConversation(conversationId);
  if (!conversation) return null;
  const message = conversation.messages.find((item) => item.id === messageId);
  if (!message) return null;
  if (typeof patch.content === 'string') message.content = patch.content;
  if (patch.error === true) message.error = true;
  else if (patch.error === false) delete message.error;
  if (patch.stopped === true) message.stopped = true;
  if (patch.mode === 'live' || patch.mode === 'demo') message.mode = patch.mode;
  if (touch) conversation.updatedAt = Date.now();
  emit();
  return message;
}

export function removeMessage(conversationId, messageId) {
  const conversation = getConversation(conversationId);
  if (!conversation) return false;
  const index = conversation.messages.findIndex((item) => item.id === messageId);
  if (index === -1) return false;
  conversation.messages.splice(index, 1);
  emit();
  return true;
}

/* ── Model selection ─────────────────────────────────────────────────── */

export function setActiveModel(providerId, modelId) {
  if (!isValidSelection(providerId, modelId)) return null;
  const selection = { providerId, modelId };
  const active = getActiveConversation();
  if (active) {
    active.providerId = providerId;
    active.modelId = modelId;
    active.updatedAt = Date.now();
  } else {
    state.composer = selection;
  }
  emit();
  const model = getProvider(providerId)?.getModel(modelId);
  return { provider: getProvider(providerId), model };
}

export function setDefaultProvider(providerId) {
  const provider = getProvider(providerId);
  if (!provider) return false;
  if (state.settings.defaultProvider === provider.id) return true;
  state.settings.defaultProvider = provider.id;
  state.composer = { providerId: provider.id, modelId: provider.defaultModel.id };
  emit();
  return true;
}

/* ── Settings ────────────────────────────────────────────────────────── */

export function setSetting(key, value) {
  if (key === 'defaultProvider') return setDefaultProvider(value);
  const candidate = sanitizeSettings({ ...state.settings, [key]: value });
  state.settings = candidate;
  emit();
  return true;
}

export function setApiKey(providerId, key) {
  if (!getProvider(providerId)) return false;
  const clean = String(key || '').trim();
  const apiKeys = { ...state.settings.apiKeys };
  if (clean) apiKeys[providerId] = clean;
  else delete apiKeys[providerId];
  state.settings = sanitizeSettings({ ...state.settings, apiKeys });
  emit();
  return true;
}

export function removeApiKey(providerId) {
  if (!state.settings.apiKeys[providerId]) return false;
  const apiKeys = { ...state.settings.apiKeys };
  delete apiKeys[providerId];
  state.settings = sanitizeSettings({ ...state.settings, apiKeys });
  emit();
  return true;
}

/* ── Backup ──────────────────────────────────────────────────────────── */

export function exportData() {
  return {
    app: 'SmartBox',
    version: STATE_VERSION,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    conversations: state.conversations
  };
}

export function validateImport(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  if (data.app !== 'SmartBox') return false;
  if (!data.settings || typeof data.settings !== 'object') return false;
  if (data.conversations != null && !Array.isArray(data.conversations)) return false;
  return true;
}

export function importData(data) {
  if (!validateImport(data)) return false;
  const settings = sanitizeSettings(data.settings);
  const clean = sanitizeState({ settings, conversations: data.conversations || [], activeConversationId: null });
  clean.composer = defaultSelectionFor(settings);
  state = clean;
  emit();
  return true;
}

export function resetAll() {
  state = freshState();
  emit();
  return true;
}

export function getStorageKey() {
  return STORAGE_KEY;
}

/** Exposed for diagnostics and tests. */
export function providerCount() {
  return providers.length;
}

export { getDefaultModel };
