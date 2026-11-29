import mongoose from 'mongoose'

const conversationSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, default: 'anonymous' },
  title: { type: String, default: 'New Conversation' },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true })

export default mongoose.models.GreenBotConversation || mongoose.model('GreenBotConversation', conversationSchema)
