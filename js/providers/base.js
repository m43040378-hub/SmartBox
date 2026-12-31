/**
 * SmartBox — provider foundation.
 * Every AI provider implements the same small contract:
 *   buildRequest(), extractDelta(), extractText(), authHeaders(), testConnection(), streamChat().
 * Real network calls only happen when the caller explicitly invokes streamChat/testConnection.
 */

export class ProviderError extends Error {
  constructor(message, { code = 'provider', status = 0, detail = '' } = {}) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
    this.status = status;
    this.detail = detail || message;
  }
}

export function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Minimal Server-Sent Events reader for fetch Response bodies.
 * Splits frames on blank lines, joins multi-line `data:` payloads and ignores comments/keep-alives.
 */
export async function consumeSSE(response, onData) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    throw new ProviderError('Streaming is not supported by this browser.', { code: 'stream' });
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const handleBlock = (block) => {
    if (!block) return;
    const dataLines = [];
    for (const rawLine of block.split('\n')) {
      const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
      if (!line || line.startsWith(':')) continue;
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).replace(/^ /, ''));
      }
    }
    if (dataLines.length) onData(dataLines.join('\n'));
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        handleBlock(block);
        boundary = buffer.indexOf('\n\n');
      }
    }
    buffer += decoder.decode();
    buffer = buffer.replace(/\r\n/g, '\n');
    if (buffer.trim()) handleBlock(buffer);
  } finally {
    try {
      reader.releaseLock();
    } catch (_error) {
      // Already released.
    }
  }
}

export class BaseProvider {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.endpoint = config.endpoint;
    this.modelsEndpoint = config.modelsEndpoint || '';
    this.docsUrl = config.docsUrl || '';
    this.keyHint = config.keyHint || 'API key';
    this.desc = config.desc || { fa: '', en: '' };
    this.models = (config.models || []).map((model) => ({ tags: [], ...model }));
    this.capabilities = { streaming: true, live: true, ...(config.capabilities || {}) };
    this._cachedKey = undefined;
  }

  /** First model in the list is the provider default. */
  get defaultModel() {
    return this.models[0];
  }

  getModel(modelId) {
    return this.models.find((model) => model.id === modelId) || this.defaultModel;
  }

  hasKey(settings) {
    return Boolean(settings?.apiKeys?.[this.id] && String(settings.apiKeys[this.id]).trim());
  }

  apiKey(settings) {
    return String(settings?.apiKeys?.[this.id] || '').trim();
  }

  /* ── Interface for subclasses ─────────────────────────────────────── */

  authHeaders(_apiKey) {
    throw new Error(`${this.id}: authHeaders() is not implemented`);
  }

  buildRequest(_params) {
    throw new Error(`${this.id}: buildRequest() is not implemented`);
  }

  extractDelta(_payload) {
    throw new Error(`${this.id}: extractDelta() is not implemented`);
  }

  extractText(_payload) {
    throw new Error(`${this.id}: extractText() is not implemented`);
  }

  /* ── Shared error parsing ─────────────────────────────────────────── */

  static async errorFromResponse(response) {
    let detail = '';
    try {
      const text = await response.text();
      if (text) {
        try {
          const data = JSON.parse(text);
          detail = BaseProvider.readErrorDetail(data) || text.slice(0, 240);
        } catch (_error) {
          detail = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
        }
      }
    } catch (_error) {
      // Body unreadable — fall back to the status line.
    }
    if (!detail) detail = `${response.status} ${response.statusText || 'Request failed'}`.trim();
    return new ProviderError(`HTTP ${response.status}: ${detail}`, {
      code: 'http',
      status: response.status,
      detail
    });
  }

  static readErrorDetail(data) {
    if (!data) return '';
    const candidate = data.error ?? data;
    if (typeof candidate === 'string') return candidate;
    if (typeof candidate.message === 'string') return candidate.message;
    if (Array.isArray(candidate.details)) {
      const joined = candidate.details.map((item) => item?.message || String(item)).join('; ');
      if (joined) return joined;
    }
    if (typeof candidate.detail === 'string') return candidate.detail;
    return '';
  }

  /* ── Connection test (live key validation) ────────────────────────── */

  async testConnection({ apiKey, signal } = {}) {
    if (!this.modelsEndpoint) {
      return { ok: true, skipped: true };
    }
    let response;
    try {
      response = await fetch(this.modelsEndpoint, {
        method: 'GET',
        headers: { ...this.authHeaders(apiKey), ...(this.extraHeaders || {}) },
        signal
      });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw new ProviderError('network', { code: 'network' });
    }
    if (!response.ok) throw await BaseProvider.errorFromResponse(response);
    return { ok: true };
  }

  /* ── Chat streaming ───────────────────────────────────────────────── */

  async streamChat({ apiKey, modelId, messages, signal, onDelta }) {
    const request = this.buildRequest({ apiKey, modelId, messages });
    let response;
    try {
      response = await fetch(request.url, {
        method: 'POST',
        headers: request.headers,
        body: JSON.stringify(request.body),
        signal
      });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw new ProviderError('network', { code: 'network' });
    }
    if (!response.ok) throw await BaseProvider.errorFromResponse(response);

    let fullText = '';
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const push = (text) => {
      if (!text) return;
      fullText += text;
      onDelta?.(text);
    };

    if (contentType.includes('text/event-stream')) {
      let streamError = null;
      await consumeSSE(response, (data) => {
        if (data === '[DONE]') return;
        let payload;
        try {
          payload = JSON.parse(data);
        } catch (_error) {
          return; // Ignore keep-alives / malformed fragments.
        }
        if (payload?.error) {
          streamError = new ProviderError(BaseProvider.readErrorDetail(payload) || 'Stream error', {
            code: 'http',
            detail: BaseProvider.readErrorDetail(payload)
          });
          return;
        }
        push(this.extractDelta(payload));
      });
      if (streamError) throw streamError;
    } else {
      let payload;
      try {
        payload = await response.json();
      } catch (_error) {
        throw new ProviderError('Invalid JSON response', { code: 'parse' });
      }
      if (payload?.error) {
        const detail = BaseProvider.readErrorDetail(payload) || 'Provider error';
        throw new ProviderError(detail, { code: 'http', detail });
      }
      push(this.extractText(payload));
    }

    if (!fullText) {
      throw new ProviderError('Empty response', { code: 'empty' });
    }
    return fullText;
  }
}
