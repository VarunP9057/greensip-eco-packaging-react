import dotenv from 'dotenv'
dotenv.config()

export const config = {
  port: Number(process.env.PORT) || 3001,
  mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/greensip',
  llmProvider: process.env.LLM_PROVIDER || (process.env.GEMINI_API_KEY ? 'gemini' : (process.env.OPENAI_API_KEY ? 'openai' : 'local')),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  chatModel: process.env.CHAT_MODEL || (process.env.GEMINI_API_KEY ? 'gemini-1.5-flash' : 'gpt-4o-mini'),
  embeddingModel: process.env.EMBEDDING_MODEL || (process.env.GEMINI_API_KEY ? 'text-embedding-004' : 'text-embedding-3-small'),
}

export default config
