# Provider architecture / معماری ارائه‌دهندگان

> کوتاه به فارسی: هر ارائه‌دهنده یک کلاس در `js/providers/` است که از `BaseProvider` ارث می‌برد و یک قرارداد مشترک دارد
> (`authHeaders`، `buildRequest`، `extractDelta`، `extractText`، `streamChat`، `testConnection`).
> OpenAI، OpenRouter، Groq و NVIDIA روی آداپتور مشترک `openai-compatible.js` سوارند و Gemini آداپتور مخصوص خود را دارد.
> در حالت «نمایشی» یا وقتی کلید ذخیره نشده، هیچ درخواست شبکه‌ای ارسال نمی‌شود و پاسخ‌ها از `js/services/simulator.js` می‌آید.
> برای افزودن ارائه‌دهنده‌ی جدید: یک فایل در `js/providers/` بسازید، در `registry.js` ثبتش کنید و در صورت نیاز ترجمه‌ها را به `i18n.js` اضافه کنید.

SmartBox talks to AI providers through a small, uniform contract. Nothing outside `js/providers/` knows which vendor is behind a model: the chat view asks the registry for a provider + model, and the provider turns the conversation into an HTTP request and streams the answer back as plain text deltas.

## 1. Registry

`js/providers/registry.js` is the only place the rest of the app imports from:

```js
export const providers = [
  new OpenAIProvider(),
  new GeminiProvider(),
  new OpenRouterProvider(),
  new GroqProvider(),
  new NvidiaProvider()
];

getProvider(id)            // provider instance or null
getModelInfo(pid, mid)     // { provider, model } or null
isValidSelection(pid, mid) // guards restored selections
allModelEntries()          // [{ provider, model }, …] (20 entries in v0.1)
```

The first model in a provider's `models` array is its default; the first provider (`openai`) is the app default.

## 2. The contract — `BaseProvider` (`js/providers/base.js`)

| Member | Signature | Purpose |
| --- | --- | --- |
| `constructor(config)` | `{ id, name, endpoint, modelsEndpoint, docsUrl, keyHint, desc, models, capabilities }` | static metadata + model catalogue |
| `defaultModel` | getter | first entry of `models` |
| `getModel(modelId)` | `→ model` | falls back to the default model |
| `hasKey(settings)` / `apiKey(settings)` | `→ boolean / string` | reads `settings.apiKeys[id]` |
| `authHeaders(apiKey)` | `→ { header: value }` | authentication headers |
| `buildRequest({ apiKey, modelId, messages })` | `→ { url, headers, body }` | pure function, no network — easy to unit-test |
| `extractDelta(payload)` | `→ string` | text fragment from one streamed event |
| `extractText(payload)` | `→ string` | text from a non-streamed response |
| `testConnection({ apiKey, signal })` | `→ { ok }` | `GET modelsEndpoint` with the key (skipped if none) |
| `streamChat({ apiKey, modelId, messages, signal, onDelta })` | `→ Promise<string>` | `fetch` + SSE parsing, calls `onDelta(text)` per fragment, returns the full text |
| `BaseProvider.errorFromResponse(response)` | `→ ProviderError` | normalizes `{ error: { message } }`, `{ detail }`, text bodies |

Errors are always a `ProviderError` with `code`: `network` | `http` | `stream` | `provider`, plus `status` and `detail`. `AbortError` is re-thrown untouched so the UI can tell "stopped by user" from a real failure.

`consumeSSE(response, onData)` in `base.js` is a ~40-line Server-Sent Events reader: splits frames on blank lines, joins multi-line `data:` payloads, ignores comments/keep-alives and tolerates CRLF.

## 3. Built-in providers

| Provider | Adapter | Chat endpoint | Key check (`GET`) | Key looks like |
| --- | --- | --- | --- | --- |
| OpenAI | `openai.js` → `OpenAICompatibleProvider` | `https://api.openai.com/v1/chat/completions` | `/v1/models` | `sk-proj-…` |
| Google Gemini | `gemini.js` → `GeminiProvider` | `https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent?alt=sse` | `/v1beta/models` | `AIza…` |
| OpenRouter | `openrouter.js` | `https://openrouter.ai/api/v1/chat/completions` | `/api/v1/models` | `sk-or-v1-…` |
| Groq | `groq.js` | `https://api.groq.com/openai/v1/chat/completions` | `/openai/v1/models` | `gsk_…` |
| NVIDIA | `nvidia.js` | `https://integrate.api.nvidia.com/v1/chat/completions` | `/v1/models` | `nvapi-…` |

All five use `Authorization: Bearer <key>` except Gemini, which sends `x-goog-api-key`. OpenRouter adds `X-Title: SmartBox`.

### OpenAI-compatible request (OpenAI, OpenRouter, Groq, NVIDIA)

```jsonc
POST {endpoint}
Authorization: Bearer <key>
Content-Type: application/json

{
  "model": "gpt-4.1-mini",
  "messages": [
    { "role": "system", "content": "You are SmartBox, …" },   // SMARTBOX_SYSTEM_PROMPT
    { "role": "user", "content": "…" }                         // last ≤ 24 clean user/assistant turns
  ],
  "stream": true,
  "temperature": 0.7
}
```

The stream is standard SSE: `data: {"choices":[{"delta":{"content":"…"}}]}` … `data: [DONE]`.
`sanitizeHistory()` drops empty turns, error placeholders and orphan assistant messages before sending.

### Gemini request

```jsonc
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse
x-goog-api-key: <key>

{
  "systemInstruction": { "parts": [{ "text": "You are SmartBox, …" }] },
  "contents": [
    { "role": "user",  "parts": [{ "text": "…" }] },
    { "role": "model", "parts": [{ "text": "…" }] }            // assistant → model
  ],
  "generationConfig": { "temperature": 0.8 }
}
```

Deltas come from `candidates[0].content.parts[].text`.

## 4. Adding a provider

1. Create `js/providers/<name>.js`:

```js
import { OpenAICompatibleProvider } from './openai-compatible.js';

export class MyProvider extends OpenAICompatibleProvider {
  constructor() {
    super({
      id: 'myprovider',
      name: 'My Provider',
      endpoint: 'https://api.example.com/v1/chat/completions',
      modelsEndpoint: 'https://api.example.com/v1/models',
      docsUrl: 'https://example.com/keys',
      keyHint: 'mp-…',
      desc: { fa: 'توضیح فارسی', en: 'English description' },
      models: [
        { id: 'model-a', name: 'Model A', desc: { fa: '…', en: '…' }, tags: ['fast'] },
        { id: 'model-b', name: 'Model B', desc: { fa: '…', en: '…' }, tags: ['reasoning'] }
      ]
    });
  }
}
```

2. Register it in `js/providers/registry.js` (`providers.push(new MyProvider())` or add to the array).
3. Add UI strings (`providers.myprovider.*`, `models.*` descriptions if needed) to `js/i18n.js` (both `fa` and `en`).
4. Reload — the Models view, model picker, Settings → AI keys and the chat automatically pick it up.

For a non-OpenAI API, extend `BaseProvider` directly and implement `authHeaders`, `buildRequest`, `extractDelta`, `extractText` (see `gemini.js`, ~100 lines).

## 5. Demo mode vs. live mode

| | Demo (default) | Live |
| --- | --- | --- |
| When | always, until a key is saved **and** the connection mode is set to Live | key saved + Settings → AI → connection mode = Live (or the status pill in the header) |
| Network | none — `js/services/simulator.js` | direct `fetch` from the browser/WebView to the provider |
| Output | markdown-rich canned answers streamed with natural delays, can be stopped | real provider stream |

Notes for live mode:

- Keys live only in this device's `localStorage` (`smartbox.state.v1`); they are never sent anywhere except the provider's own endpoint.
- Requests go straight from the browser, so providers that don't send permissive CORS headers will fail with a `network` error. For a production deployment put a tiny proxy/backend in front and point `endpoint` at it.
- A saved key can be verified with the **Test connection** button in Settings → AI (`provider.testConnection()`).
- A 401/403 from the provider is surfaced as a readable toast and the message is flagged with an error badge in the chat; the failed turn is not sent back to the model as history.
