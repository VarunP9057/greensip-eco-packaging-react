import mongoose from 'mongoose'
import config from '../config/environment.js'
import KnowledgeDocument from '../greenbot/models/KnowledgeDocument.js'
import Product from '../../models/Product.js'
import { SEED_CATALOG } from '../../data/seedCatalog.js'
import { getEmbedding } from '../greenbot/services/embedding.service.js'

export async function ingestProductsKnowledge() {
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(config.mongoUrl)
  }

  let products = []
  try {
    products = await Product.find().lean()
  } catch {
    products = SEED_CATALOG
  }
  if (!products.length) products = SEED_CATALOG

  console.log(`[Ingestion] Indexing ${products.length} products into KnowledgeDocument...`)

  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    const prices = p.prices instanceof Map ? Object.fromEntries(p.prices) : (p.prices || {})
    const priceDisplay = Object.entries(prices).map(([k, v]) => `${k}: ₹${v}`).join(', ')
    const content = `Product: ${p.name}. Material: ${p.material}. Available sizes: ${p.sizes ? p.sizes.join(', ') : p.size}. Price: ${priceDisplay}. Description: ${p.blurb}. Recommended uses: ${p.uses ? p.uses.join(', ') : 'Daily hydration'}. Reusability: ${p.life === '1year' ? 'Multi-year durable reusable' : 'Compostable/circular'}.`

    const embedding = await getEmbedding(`${p.name} ${content}`)

    await KnowledgeDocument.findOneAndUpdate(
      { productId: p.id },
      {
        title: p.name,
        pageUrl: `#/product/${p.id}`,
        pageType: 'product',
        content,
        chunkNumber: 0,
        embedding,
        productId: p.id,
        metadata: {
          material: p.material,
          category: p.category,
        },
        updatedAt: new Date(),
      },
      { upsert: true, new: true }
    )
  }

  console.log(`[Ingestion] Ingested ${products.length} products successfully!`)
}

if (process.argv[1]?.endsWith('ingestProducts.js')) {
  ingestProductsKnowledge()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[IngestProducts Error]:', err)
      process.exit(1)
    })
}

export default ingestProductsKnowledge
