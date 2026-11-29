/**
 * Utility to format markdown and extract formatted text elements
 */
export function formatINR(val) {
  if (typeof val !== 'number') return '₹0'
  return `₹${val.toLocaleString('en-IN')}`
}

export function formatTimestamp(date) {
  const d = date ? new Date(date) : new Date()
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function sanitizeQuery(text) {
  if (!text) return ''
  return text.trim().slice(0, 500)
}
