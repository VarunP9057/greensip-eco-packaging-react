import mongoose from 'mongoose'

const businessConversationSchema = new mongoose.Schema({
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessPlan', required: true },
  userId: { type: String, default: 'guest-founder' },
  messages: [{
    id: { type: String, required: true },
    sender: { type: String, enum: ['user', 'advisor'], required: true },
    text: { type: String, required: true },
    intent: { type: String, default: 'GENERAL' },
    data: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
  }],
  context: {
    planTitle: String,
    budget: Number,
    activeIdeaIndex: Number,
    lastCalculatedProfit: Number
  }
}, { timestamps: true })

export default mongoose.models.BusinessConversation || mongoose.model('BusinessConversation', businessConversationSchema)
