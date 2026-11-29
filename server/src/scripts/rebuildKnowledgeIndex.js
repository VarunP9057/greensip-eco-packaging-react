import { ingestWebsiteKnowledge } from './ingestWebsite.js'
import { ingestProductsKnowledge } from './ingestProducts.js'

export async function rebuildKnowledgeIndex() {
  console.log('[RebuildKnowledgeIndex] Starting complete knowledge rebuild...')
  await ingestWebsiteKnowledge()
  await ingestProductsKnowledge()
  console.log('[RebuildKnowledgeIndex] Successfully rebuilt entire knowledge index!')
}

if (process.argv[1]?.endsWith('rebuildKnowledgeIndex.js')) {
  rebuildKnowledgeIndex()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}

export default rebuildKnowledgeIndex
