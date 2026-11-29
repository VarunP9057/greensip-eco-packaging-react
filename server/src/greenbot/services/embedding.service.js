import config from '../../config/environment.js'

/**
 * Deterministic hash-based semantic embedding generator for offline / fallback mode.
 * Generates a 64-dimensional normalized vector.
 */
function generateLocalEmbedding(text) {
  const DIM = 64
  const vec = new Float64Array(DIM)
  if (!text) return Array.from(vec)

  const clean = text.toLowerCase().replace(/[^\w\s]/g, ' ')
  const words = clean.split(/\s+/).filter(Boolean)

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    let h = 0x811c9dc5
    for (let c = 0; c < word.length; c++) {
      h ^= word.charCodeAt(c)
      h = Math.imul(h, 0x01000193)
    }
    const idx = Math.abs(h) % DIM
    const weight = 1.0 / (1 + i * 0.05)
    vec[idx] += weight
    // Add bigram influence
    if (i > 0) {
      const prev = words[i - 1]
      const biIdx = (idx + prev.charCodeAt(0)) % DIM
      vec[biIdx] += weight * 0.5
    }
  }

  // Normalize vector to unit length
  let norm = 0
  for (let i = 0; i < DIM; i++) norm += vec[i] * vec[i]
  norm = Math.sqrt(norm)
  if (norm > 0) {
    for (let i = 0; i < DIM; i++) vec[i] /= norm
  }

  return Array.from(vec)
}

export async function getEmbedding(text) {
  if (!text || typeof text !== 'string') {
    return generateLocalEmbedding('')
  }

  // 1. Google Gemini Embeddings
  if (config.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.embeddingModel}:embedContent?key=${config.geminiApiKey}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: { parts: [{ text: text.slice(0, 2048) }] },
        }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.embedding?.values) {
          return data.embedding.values
        }
      }
    } catch (e) {
      console.warn('[EmbeddingService] Gemini embedding failed, using fallback:', e.message)
    }
  }

  // 2. OpenAI Embeddings
  if (config.openaiApiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.embeddingModel || 'text-embedding-3-small',
          input: text.slice(0, 2048),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.data?.[0]?.embedding) {
          return data.data[0].embedding
        }
      }
    } catch (e) {
      console.warn('[EmbeddingService] OpenAI embedding failed, using fallback:', e.message)
    }
  }

  // 3. Fallback deterministic local embedding
  return generateLocalEmbedding(text)
}

export default { getEmbedding }
