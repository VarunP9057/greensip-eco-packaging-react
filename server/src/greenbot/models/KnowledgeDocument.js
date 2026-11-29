import mongoose from 'mongoose'

const knowledgeDocumentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  pageUrl: { type: String, required: true, index: true },
  pageType: {
    type: String,
    enum: ['about', 'product', 'faq', 'shipping', 'returns', 'customization', 'sustainability', 'ai_tools', 'general', 'contact'],
    required: true,
  },
  content: { type: String, required: true },
  chunkNumber: { type: Number, default: 0 },
  embedding: [{ type: Number }],
  productId: { type: String, index: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true })

// Text index for keyword / BM25 fallback search
knowledgeDocumentSchema.index({ title: 'text', content: 'text' })

export default mongoose.models.KnowledgeDocument || mongoose.model('KnowledgeDocument', knowledgeDocumentSchema)
