/** SmartBox — OpenRouter adapter (one API, many model vendors). */
import { OpenAICompatibleProvider } from './openai-compatible.js';

export class OpenRouterProvider extends OpenAICompatibleProvider {
  constructor() {
    super({
      id: 'openrouter',
      name: 'OpenRouter',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      modelsEndpoint: 'https://openrouter.ai/api/v1/models',
      docsUrl: 'https://openrouter.ai/keys',
      keyHint: 'sk-or-v1-…',
      extraHeaders: { 'X-Title': 'SmartBox' },
      desc: {
        fa: 'یک کلید برای دسترسی به مدل‌های OpenAI، Gemini، Claude، DeepSeek و بیشتر.',
        en: 'One key for models from OpenAI, Gemini, Claude, DeepSeek and beyond.'
      },
      models: [
        {
          id: 'openrouter/auto',
          name: 'Auto Router',
          desc: { fa: 'مسیریابی خودکار بین بهترین مدل‌های موجود برای هر پرسش.', en: 'Automatically routes each prompt to the best available model.' },
          tags: ['auto', 'smart']
        },
        {
          id: 'openai/gpt-4.1-mini',
          name: 'GPT-4.1 mini',
          desc: { fa: 'سریع و مقرون‌به‌صرفه برای کارهای روزمره.', en: 'Fast and cost-effective for everyday tasks.' },
          tags: ['fast', 'balanced']
        },
        {
          id: 'google/gemini-2.5-flash',
          name: 'Gemini 2.5 Flash',
          desc: { fa: 'پاسخ‌های سریع با زمینه‌ی طولانی و درک چندوجهی.', en: 'Quick answers with long context and multimodal understanding.' },
          tags: ['fast', 'longContext']
        },
        {
          id: 'anthropic/claude-3.7-sonnet',
          name: 'Claude 3.7 Sonnet',
          desc: { fa: 'قوی در استدلال، نگارش دقیق و کدنویسی.', en: 'Strong at reasoning, careful writing and coding.' },
          tags: ['reasoning', 'coding']
        },
        {
          id: 'deepseek/deepseek-chat-v3-0324',
          name: 'DeepSeek V3',
          desc: { fa: 'مدل باز و قدرتمند برای کد و گفت‌وگوی فنی.', en: 'A powerful open model for code and technical chats.' },
          tags: ['open', 'coding']
        }
      ]
    });
  }
}
