/** SmartBox — Google Gemini adapter (Generative Language API, v1beta). */
import { BaseProvider } from './base.js';
import { SMARTBOX_SYSTEM_PROMPT, sanitizeHistory } from './openai-compatible.js';

export class GeminiProvider extends BaseProvider {
  constructor() {
    super({
      id: 'gemini',
      name: 'Google Gemini',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
      modelsEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
      docsUrl: 'https://aistudio.google.com/app/apikey',
      keyHint: 'AIza…',
      desc: {
        fa: 'مدل‌های چندوجهی Gemini از Google با زمینه‌ی طولانی و سرعت بالا.',
        en: 'Google’s multimodal Gemini models with long context and speed.'
      },
      models: [
        {
          id: 'gemini-2.5-flash',
          name: 'Gemini 2.5 Flash',
          desc: { fa: 'سریع و همه‌فن‌حریف؛ انتخاب پیش‌فرض برای گفت‌وگوهای روزمره.', en: 'Fast and versatile — the default for everyday conversations.' },
          tags: ['fast', 'balanced', 'vision']
        },
        {
          id: 'gemini-2.5-pro',
          name: 'Gemini 2.5 Pro',
          desc: { fa: 'استدلال عمیق‌تر و درک زمینه‌های طولانی برای کارهای سخت.', en: 'Deeper reasoning and long-context understanding for hard tasks.' },
          tags: ['reasoning', 'smart', 'longContext']
        },
        {
          id: 'gemini-2.5-flash-lite',
          name: 'Gemini 2.5 Flash-Lite',
          desc: { fa: 'سبک‌ترین و بهینه‌ترین گزینه برای پاسخ‌های سریع.', en: 'The lightest, most efficient option for quick replies.' },
          tags: ['lightweight', 'fast', 'efficient']
        }
      ]
    });
  }

  authHeaders(apiKey) {
    return { 'x-goog-api-key': apiKey };
  }

  modelPath(modelId) {
    const model = this.getModel(modelId);
    return String(model.id).replace(/^models\//, '');
  }

  buildRequest({ apiKey, modelId, messages }) {
    const history = sanitizeHistory(messages);
    const contents = [];
    for (const message of history) {
      const role = message.role === 'assistant' ? 'model' : 'user';
      const last = contents[contents.length - 1];
      if (last && last.role === role) {
        last.parts[0].text += `\n\n${message.content}`;
      } else {
        contents.push({ role, parts: [{ text: message.content }] });
      }
    }
    const body = {
      systemInstruction: { parts: [{ text: SMARTBOX_SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.8 }
    };
    return {
      url: `${this.endpoint}/${encodeURIComponent(this.modelPath(modelId))}:streamGenerateContent?alt=sse`,
      headers: {
        'Content-Type': 'application/json',
        ...this.authHeaders(apiKey)
      },
      body
    };
  }

  extractDelta(payload) {
    const candidate = payload?.candidates?.[0];
    const parts = candidate?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((part) => part && part.thought !== true)
      .map((part) => part.text || '')
      .join('');
  }

  extractText(payload) {
    const candidate = payload?.candidates?.[0];
    const parts = candidate?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts.map((part) => part?.text || '').join('');
  }
}
