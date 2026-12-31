/** SmartBox — Groq adapter (ultra-fast inference on open models). */
import { OpenAICompatibleProvider } from './openai-compatible.js';

export class GroqProvider extends OpenAICompatibleProvider {
  constructor() {
    super({
      id: 'groq',
      name: 'Groq',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      modelsEndpoint: 'https://api.groq.com/openai/v1/models',
      docsUrl: 'https://console.groq.com/keys',
      keyHint: 'gsk_…',
      desc: {
        fa: 'پاسخ‌های بسیار سریع روی مدل‌های باز و کارآمد.',
        en: 'Blazing-fast replies on efficient open models.'
      },
      models: [
        {
          id: 'llama-3.3-70b-versatile',
          name: 'Llama 3.3 70B',
          desc: { fa: 'همه‌فن‌حریف و سریع برای گفت‌وگو، خلاصه‌سازی و تحلیل.', en: 'A fast all-rounder for chat, summaries and analysis.' },
          tags: ['open', 'fast', 'smart']
        },
        {
          id: 'openai/gpt-oss-120b',
          name: 'GPT-OSS 120B',
          desc: { fa: 'استدلال قوی با مدل باز و پرظرفیت.', en: 'Strong reasoning from a large open-weight model.' },
          tags: ['reasoning', 'open']
        },
        {
          id: 'openai/gpt-oss-20b',
          name: 'GPT-OSS 20B',
          desc: { fa: 'سبک و کم‌تأخیر برای پاسخ‌های لحظه‌ای.', en: 'Lightweight and low-latency for instant responses.' },
          tags: ['fast', 'open', 'lightweight']
        },
        {
          id: 'qwen/qwen3-32b',
          name: 'Qwen3 32B',
          desc: { fa: 'مدل باز با توان خوب در کدنویسی و استدلال.', en: 'An open model with solid coding and reasoning skills.' },
          tags: ['coding', 'reasoning', 'open']
        }
      ]
    });
  }
}
