/**
 * Response Formatter: guarantees clean markdown, correct currency format,
 * structured product payloads, and source citations.
 */
export function formatINR(val) {
  if (typeof val !== 'number') return '₹0'
  return `₹${val.toLocaleString('en-IN')}`
}

export function cleanMarkdown(text) {
  if (!text) return ''
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function formatSources(docs = []) {
  return docs.map((d) => ({
    title: d.title || 'GreenSip Knowledge Base',
    url: d.pageUrl || '#/',
    pageType: d.pageType || 'general',
    snippet: d.content ? (d.content.slice(0, 160) + '...') : '',
  }))
}

export function buildNavigationAction(title, path) {
  return {
    label: title,
    type: 'navigate',
    payload: { path },
  }
}
