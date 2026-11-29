import { retrieveRelevantDocs } from './retrieval.service.js'
import { searchProducts } from './product.service.js'
import { truncateToTokens } from '../utils/tokenCounter.js'

/**
 * RAG Service for GreenBot AI
 * Orchestrates document retrieval, product catalog augmentation, and context synthesis.
 */
export async function buildRAGContext(query, intentResult) {
  const context = {
    retrievedDocs: [],
    productMatches: [],
    contextSnippet: '',
  }

  // 1. Retrieve website knowledge if needed
  if (intentResult.needsRetrieval) {
    const docs = await retrieveRelevantDocs(query, { topK: 3 })
    context.retrievedDocs = docs
  }

  // 2. Retrieve product matches if product search is requested
  if (intentResult.needsProductSearch) {
    const products = await searchProducts(intentResult.filters || {})
    context.productMatches = products
  }

  // 3. Assemble readable context snippet
  const docSnippets = context.retrievedDocs
    .map((d, i) => `[Source ${i + 1}: ${d.title} (${d.pageUrl})]\n${d.content}`)
    .join('\n\n')

  const productSnippets = context.productMatches
    .map((p) => `- ${p.name} | Material: ${p.material} | Price: ${p.priceDisplay} | Sizes: ${p.size} | Description: ${p.blurb}`)
    .join('\n')

  let combined = ''
  if (docSnippets) {
    combined += `=== VERIFIED GREENIP KNOWLEDGE ===\n${docSnippets}\n\n`
  }
  if (productSnippets) {
    combined += `=== LIVE PRODUCT CATALOG ===\n${productSnippets}\n\n`
  }

  context.contextSnippet = truncateToTokens(combined, 1500)
  return context
}

export default { buildRAGContext }
