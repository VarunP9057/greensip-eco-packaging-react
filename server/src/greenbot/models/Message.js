import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  messageId: { type: String, required: true, unique: true },
  sender: { type: String, enum: ['user', 'bot', 'system'], required: true },
  text: { type: String, required: true },
  intent: { type: String, default: 'GENERAL_CHAT' },
  products: [{ type: mongoose.Schema.Types.Mixed }],
  sources: [{ type: mongoose.Schema.Types.Mixed }],
  actions: [{ type: mongoose.Schema.Types.Mixed }],
  comparison: { type: mongoose.Schema.Types.Mixed, default: null },
  feedback: { type: String, enum: ['up', 'down', 'none'], default: 'none' },
}, { timestamps: true })

export default mongoose.models.GreenBotMessage || mongoose.model('GreenBotMessage', messageSchema)
