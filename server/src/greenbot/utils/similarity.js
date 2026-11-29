/**
 * Calculates cosine similarity between two numeric vectors.
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0
  let dotProduct = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Token overlap (Jaccard similarity) for keyword matching fallback
 */
export function keywordOverlapScore(query, text) {
  if (!query || !text) return 0
  const qTokens = new Set(query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean))
  const tTokens = new Set(text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean))
  if (qTokens.size === 0 || tTokens.size === 0) return 0

  let matches = 0
  for (const token of qTokens) {
    if (tTokens.has(token)) matches++
  }
  return matches / Math.sqrt(qTokens.size * tTokens.size)
}
