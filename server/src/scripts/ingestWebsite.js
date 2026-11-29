import mongoose from 'mongoose'
import config from '../config/environment.js'
import KnowledgeDocument from '../greenbot/models/KnowledgeDocument.js'
import { WEBSITE_KNOWLEDGE } from '../greenbot/services/websiteKnowledge.service.js'
import { getEmbedding } from '../greenbot/services/embedding.service.js'

export async function ingestWebsiteKnowledge() {
  console.log('[Ingestion] Connecting to MongoDB...')
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(config.mongoUrl)
  }

  console.log(`[Ingestion] Indexing ${WEBSITE_KNOWLEDGE.length} website pages into KnowledgeDocument...`)

  for (let i = 0; i < WEBSITE_KNOWLEDGE.length; i++) {
    const item = WEBSITE_KNOWLEDGE[i]
    console.log(`[Ingestion] Processing chunk ${i + 1}/${WEBSITE_KNOWLEDGE.length}: "${item.title}"`)

    const embedding = await getEmbedding(`${item.title} ${item.content}`)

    await KnowledgeDocument.findOneAndUpdate(
      { pageUrl: item.pageUrl, chunkNumber: i },
      {
        title: item.title,
        pageUrl: item.pageUrl,
        pageType: item.pageType,
        content: item.content,
        chunkNumber: i,
        embedding,
        updatedAt: new Date(),
      },
      { upsert: true, new: true }
    )
  }

  const count = await KnowledgeDocument.countDocuments()
  console.log(`[Ingestion] Complete! Total KnowledgeDocuments in MongoDB: ${count}`)
}

if (process.argv[1]?.endsWith('ingestWebsite.js')) {
  ingestWebsiteKnowledge()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Ingestion Error]:', err)
      process.exit(1)
    })
}

export default ingestWebsiteKnowledge
