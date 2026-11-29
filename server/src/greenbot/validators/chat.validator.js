export function validateChatInput(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object' }
  }
  const text = (payload.message || payload.text || payload.query || '').trim()
  if (!text) {
    return { valid: false, error: 'Message cannot be empty' }
  }
  if (text.length > 1000) {
    return { valid: false, error: 'Message exceeds maximum length of 1000 characters' }
  }
  // Remove invisible control characters except newline and tab
  const sanitized = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
  return {
    valid: true,
    message: sanitized,
    conversationId: payload.conversationId || null,
    metadata: payload.metadata || {},
  }
}
