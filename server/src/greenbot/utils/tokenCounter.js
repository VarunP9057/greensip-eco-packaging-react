/**
 * Estimates token count for English/multilingual text (approx ~4 chars per token).
 */
export function countTokens(text) {
  if (!text) return 0
  return Math.ceil(text.length / 4)
}

/**
 * Truncates text to a maximum token budget.
 */
export function truncateToTokens(text, maxTokens = 1000) {
  if (!text) return ''
  const estTokens = countTokens(text)
  if (estTokens <= maxTokens) return text
  const maxChars = maxTokens * 4
  return text.slice(0, maxChars) + '...'
}
