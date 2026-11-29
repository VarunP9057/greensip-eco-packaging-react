import { retrieveRelevantDocs } from '../services/retrieval.service.js'

export async function executeWebsiteSearch(queryText, pageType = null) {
  const docs = await retrieveRelevantDocs(queryText, { topK: 4 })
  const filtered = pageType ? docs.filter((d) => d.pageType === pageType) : docs
  return {
    documents: filtered.length ? filtered : docs,
  }
}

export default { executeWebsiteSearch }
