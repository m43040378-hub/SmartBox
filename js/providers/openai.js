/** SmartBox — OpenAI adapter (Chat Completions API). */
import { OpenAICompatibleProvider } from './openai-compatible.js';

export class OpenAIProvider extends OpenAICompatibleProvider {
  constructor() {
    super({
      id: 'openai',
      name: 'OpenAI',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      modelsEndpoint: 'https://api.openai.com/v1/models',
      docsUrl: 'https://platform.openai.com/api-keys',
      keyHint: 'sk-proj-…',
      desc: {
        fa: 'مدل‌های GPT برای گفت‌وگو، کدنویسی و استدلال روزمره.',
        en: 'GPT models for conversation, coding and everyday reasoning.'
      },
      models: [
        {
          id: 'gpt-4.1-mini',
          name: 'GPT-4.1 mini',
          desc: { fa: 'سریع و مقرون‌به‌صرفه برای کارهای روزمره، نگارش و کد.', en: 'Fast and affordable for everyday writing, questions and code.' },
          tags: ['fast', 'balanced']
        },
        {
          id: 'gpt-4.1',
          name: 'GPT-4.1',
          desc: { fa: 'دقیق‌تر برای کدنویسی، تحلیل و متن‌های طولانی.', en: 'Sharper at coding, analysis and long-form work.' },
          tags: ['smart', 'coding', 'longContext']
        },
        {
          id: 'gpt-4o-mini',
          name: 'GPT-4o mini',
          desc: { fa: 'سبک و روان برای گفت‌وگوهای سریع و چندوجهی.', en: 'Light and nimble for quick, multimodal chats.' },
          tags: ['lightweight', 'vision']
        },
        {
          id: 'gpt-4o',
          name: 'GPT-4o',
          desc: { fa: 'گفت‌وگوی طبیعی و چندوجهی برای کارهای حرفه‌ای.', en: 'Natural, multimodal flagship for polished work.' },
          tags: ['vision', 'smart']
        }
      ]
    });
  }
}
