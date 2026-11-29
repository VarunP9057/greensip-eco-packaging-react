import mongoose from 'mongoose'
import config from '../config/environment.js'
import KnowledgeDocument from '../greenbot/models/KnowledgeDocument.js'
import { getEmbedding } from '../greenbot/services/embedding.service.js'

export async function generateAllEmbeddings() {
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(config.mongoUrl)
  }

  const docs = await KnowledgeDocument.find()
  console.log(`[GenerateEmbeddings] Generating embeddings for ${docs.length} documents...`)

  for (const doc of docs) {
    const text = `${doc.title} ${doc.content}`
    doc.embedding = await getEmbedding(text)
    await doc.save()
  }

  console.log(`[GenerateEmbeddings] Complete! Updated ${docs.length} documents.`)
}

if (process.argv[1]?.endsWith('generateEmbeddings.js')) {
  generateAllEmbeddings()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}

export default generateAllEmbeddings
