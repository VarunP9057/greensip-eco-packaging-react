import mongoose from 'mongoose'

const chatFeedbackSchema = new mongoose.Schema({
  messageId: { type: String, required: true, index: true },
  conversationId: { type: String, required: true },
  rating: { type: String, enum: ['up', 'down'], required: true },
  comment: { type: String, default: '' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true })

export default mongoose.models.ChatFeedback || mongoose.model('ChatFeedback', chatFeedbackSchema)
