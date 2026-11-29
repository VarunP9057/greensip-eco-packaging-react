import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  material: { type: String, enum: ['paper', 'glass', 'edible', 'essential'], required: true },
  sizes: [{ type: String }],
  size: { type: String, required: true },
  prices: { type: Map, of: Number, required: true },
  unit: { type: String, default: 'each' },
  life: { type: String, enum: ['1day', '1year'], default: '1day' },
  category: { type: String, default: 'all' },
  tags: [{ type: String }],
  uses: [{ type: String }],
  blurb: { type: String, default: '' },
  pairs: [{ type: String }],
  custom: { type: Boolean, default: false },
  customOnly: { type: Boolean, default: false },
  img: { type: String, default: '' },
  inStock: { type: Boolean, default: true },
}, { timestamps: true })

export default mongoose.models.Product || mongoose.model('Product', productSchema)

