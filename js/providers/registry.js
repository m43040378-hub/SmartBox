/**
 * SmartBox — provider registry.
 * The single place the rest of the app reads providers and models from.
 * To add a provider: create its adapter and append an instance below.
 */
import { OpenAIProvider } from './openai.js';
import { GeminiProvider } from './gemini.js';
import { OpenRouterProvider } from './openrouter.js';
import { GroqProvider } from './groq.js';
import { NvidiaProvider } from './nvidia.js';

export const providers = [
  new OpenAIProvider(),
  new GeminiProvider(),
  new OpenRouterProvider(),
  new GroqProvider(),
  new NvidiaProvider()
];

const providerIndex = new Map(providers.map((provider) => [provider.id, provider]));

export const DEFAULT_PROVIDER_ID = 'openai';
export const DEFAULT_MODEL_ID = providers[0].defaultModel.id;

export function getProvider(providerId) {
  return providerIndex.get(providerId) || null;
}

export function getDefaultModel(providerId) {
  return getProvider(providerId)?.defaultModel || null;
}

export function getModelInfo(providerId, modelId) {
  const provider = getProvider(providerId);
  if (!provider) return null;
  const model = provider.getModel(modelId);
  return model ? { provider, model } : null;
}

export function isValidSelection(providerId, modelId) {
  const provider = getProvider(providerId);
  return Boolean(provider && provider.models.some((model) => model.id === modelId));
}

export function allModelEntries() {
  const entries = [];
  for (const provider of providers) {
    for (const model of provider.models) entries.push({ provider, model });
  }
  return entries;
}

export function totalModelCount() {
  return providers.reduce((sum, provider) => sum + provider.models.length, 0);
}
