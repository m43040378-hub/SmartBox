/** SmartBox — NVIDIA adapter (NIM / integrate.api.nvidia.com). */
import { OpenAICompatibleProvider } from './openai-compatible.js';

export class NvidiaProvider extends OpenAICompatibleProvider {
  constructor() {
    super({
      id: 'nvidia',
      name: 'NVIDIA',
      endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions',
      modelsEndpoint: 'https://integrate.api.nvidia.com/v1/models',
      docsUrl: 'https://build.nvidia.com/',
      keyHint: 'nvapi-…',
      desc: {
        fa: 'مدل‌های باز و صنعتی روی زیرساخت NIM شرکت NVIDIA.',
        en: 'Open and enterprise models served through NVIDIA NIM.'
      },
      models: [
        {
          id: 'meta/llama-3.3-70b-instruct',
          name: 'Llama 3.3 70B',
          desc: { fa: 'مدل باز و متعادل برای گفت‌وگو و کارهای تحلیلی.', en: 'A balanced open model for chat and analytical work.' },
          tags: ['open', 'fast', 'balanced']
        },
        {
          id: 'deepseek-ai/deepseek-r1',
          name: 'DeepSeek R1',
          desc: { fa: 'استدلال گام‌به‌گام برای مسائل پیچیده و ریاضی.', en: 'Step-by-step reasoning for complex and mathematical problems.' },
          tags: ['reasoning', 'open']
        },
        {
          id: 'nvidia/llama-3.1-nemotron-70b-instruct',
          name: 'Nemotron 70B',
          desc: { fa: 'بهینه‌شده توسط NVIDIA برای پاسخ‌های دقیق و مفید.', en: 'Tuned by NVIDIA for accurate, helpful responses.' },
          tags: ['smart', 'balanced']
        },
        {
          id: 'qwen/qwen2.5-coder-32b-instruct',
          name: 'Qwen2.5 Coder 32B',
          desc: { fa: 'تخصصی در تولید، توضیح و بازبینی کد.', en: 'Specialized in writing, explaining and reviewing code.' },
          tags: ['coding', 'open']
        }
      ]
    });
  }
}
