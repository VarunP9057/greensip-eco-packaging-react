import mongoose from 'mongoose'

const customBottleDesignSchema = new mongoose.Schema({
  title: { type: String, default: 'My Custom GreenSip' },
  material: { type: String, enum: ['paper', 'glass'], default: 'paper' },
  size: { type: String, default: '500 ml' },
  color: { type: String, default: 'kraft' },
  capColor: { type: String, default: 'green' },
  capFinish: { type: String, default: 'matte' },
  capMaterial: { type: String, default: 'bamboo' },
  engravedText: { type: String, default: '' },
  typographyFont: { type: String, default: 'Fraunces' },
  logoUrl: { type: String, default: '' },
  packaging: { type: String, default: 'kraft-cylinder' },
  estimatedPrice: { type: Number, required: true },
  aiPrompt: { type: String, default: '' },
  aiPalette: [{ type: String }],
  creatorEmail: { type: String, default: '' },
  previewSnapshot: { type: String, default: '' },
}, { timestamps: true })

export default mongoose.models.CustomBottleDesign || mongoose.model('CustomBottleDesign', customBottleDesignSchema)

