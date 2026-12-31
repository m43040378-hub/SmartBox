/**
 * SmartBox — shared adapter for OpenAI-compatible Chat Completions APIs.
 * Used directly by OpenAI and reused by OpenRouter, Groq and NVIDIA.
 */
import { BaseProvider, consumeSSE } from './base.js';

export const SMARTBOX_SYSTEM_PROMPT = [
  'You are SmartBox, a helpful, precise and friendly AI assistant inside a modern multilingual workspace.',
  'Always reply in the same language as the user’s latest message (Persian or English).',
  'Use clean Markdown when it improves readability: short paragraphs, bold key terms, lists and fenced code blocks with a language tag.',
  'Be accurate and honest; if you are unsure, say so and suggest how to verify.',
  'Never invent API keys, links or facts. Keep answers focused and practical.'
].join(' ');

/** Normalize conversation history to clean user/assistant turns within a sensible window. */
export function sanitizeHistory(messages, limit = 24) {
  let list = (messages || [])
    .filter((message) => (message.role === 'user' || message.role === 'assistant') && !message.error)
    .map((message) => ({ role: message.role, content: String(message.content || '').trim() }))
    .filter((message) => message.content.length > 0);
  while (list.length && list[0].role !== 'user') list.shift();
  if (list.length > limit) {
    list = list.slice(-limit);
    while (list.length && list[0].role !== 'user') list.shift();
  }
  return list;
}

/** Read text from OpenAI-style content (string or array of parts). */
export function readContent(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || part?.content || ''))
      .join('');
  }
  return '';
}

export class OpenAICompatibleProvider extends BaseProvider {
  constructor(config) {
    super(config);
    this.extraHeaders = config.extraHeaders || {};
    this.temperature = config.temperature ?? 0.7;
    this.maxTokens = config.maxTokens;
    this.supportsStreaming = true;
  }

  authHeaders(apiKey) {
    return { Authorization: `Bearer ${apiKey}` };
  }

  buildRequest({ apiKey, modelId, messages }) {
    const model = this.getModel(modelId);
    const body = {
      model: model.id,
      messages: [
        { role: 'system', content: this.systemPrompt || SMARTBOX_SYSTEM_PROMPT },
        ...sanitizeHistory(messages)
      ],
      stream: this.supportsStreaming,
      temperature: this.temperature
    };
    if (this.maxTokens) body.max_tokens = this.maxTokens;
    return {
      url: this.endpoint,
      headers: {
        'Content-Type': 'application/json',
        ...this.authHeaders(apiKey),
        ...this.extraHeaders
      },
      body
    };
  }

  extractDelta(payload) {
    const choice = payload?.choices?.[0];
    if (!choice) return '';
    return readContent(choice.delta?.content);
  }

  extractText(payload) {
    const choice = payload?.choices?.[0];
    if (!choice) return '';
    return readContent(choice.message?.content) || readContent(choice.text);
  }

  /** Optional SSE override hook kept for parity with the base contract. */
  async readStream(response, onDelta) {
    let text = '';
    await consumeSSE(response, (data) => {
      if (data === '[DONE]') return;
      try {
        const payload = JSON.parse(data);
        const delta = this.extractDelta(payload);
        if (delta) {
          text += delta;
          onDelta(delta);
        }
      } catch (_error) {
        // Ignore malformed fragments.
      }
    });
    return text;
  }
}
