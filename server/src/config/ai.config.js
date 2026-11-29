import config from './environment.js'

export const aiConfig = {
  provider: config.llmProvider,
  models: {
    gemini: {
      chat: config.chatModel || 'gemini-1.5-flash',
      embedding: config.embeddingModel || 'text-embedding-004',
      vision: 'gemini-1.5-flash',
    },
    openai: {
      chat: config.chatModel || 'gpt-4o-mini',
      embedding: config.embeddingModel || 'text-embedding-3-small',
      vision: 'gpt-4o-mini',
    },
  },
  timeouts: {
    llmMs: 15000,
    embeddingMs: 8000,
  },
  rateLimits: {
    windowMs: 60 * 1000,
    maxRequestsPerWindow: 60,
  },
  retrieval: {
    topK: 5,
    minSimilarity: 0.35,
  },
}

export default aiConfig
