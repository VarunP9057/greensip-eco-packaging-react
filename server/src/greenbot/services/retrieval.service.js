import mongoose from 'mongoose'
import KnowledgeDocument from '../models/KnowledgeDocument.js'
import { WEBSITE_KNOWLEDGE } from './websiteKnowledge.service.js'
import { getEmbedding } from './embedding.service.js'
import { cosineSimilarity, keywordOverlapScore } from '../utils/similarity.js'

/**
 * Hybrid Retrieval Service:
 * Combines dense vector similarity with lexical keyword overlap.
 */
export async function retrieveRelevantDocs(queryText, options = {}) {
  const topK = options.topK || 4
  const query = (queryText || '').trim()
  if (!query) return []

  try {
    // 1. Fetch documents from MongoDB if connected, otherwise use static website knowledge
    let docs = []
    if (mongoose.connection.readyState === 1) {
      try {
        docs = await KnowledgeDocument.find().lean()
      } catch {
        docs = []
      }
    }

    if (!docs || docs.length === 0) {
      docs = WEBSITE_KNOWLEDGE.map((k, i) => ({
        ...k,
        chunkNumber: i,
        metadata: {},
      }))
    }

    // 2. Generate embedding for user query
    const queryVec = await getEmbedding(query)

    // 3. Score each document
    const scored = docs.map((doc) => {
      let vectorScore = 0
      if (doc.embedding && doc.embedding.length > 0) {
        vectorScore = cosineSimilarity(queryVec, doc.embedding)
      }

      const textToMatch = `${doc.title} ${doc.content}`
      const keywordScore = keywordOverlapScore(query, textToMatch)

      // Hybrid combination: 60% semantic + 40% keyword match
      const combinedScore = (vectorScore > 0 ? (vectorScore * 0.6 + keywordScore * 0.4) : keywordScore)

      return {
        ...doc,
        score: combinedScore,
      }
    })

    // 4. Sort descending by relevance score
    scored.sort((a, b) => b.score - a.score)

    return scored.slice(0, topK)
  } catch (err) {
    console.error('[RetrievalService] Error retrieving docs:', err.message)
    return []
  }
}

export default { retrieveRelevantDocs }
