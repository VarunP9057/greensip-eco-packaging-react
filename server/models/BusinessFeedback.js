import mongoose from 'mongoose'

const businessFeedbackSchema = new mongoose.Schema({
  planId: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comments: { type: String, default: '' },
  userId: { type: String, default: 'guest-founder' }
}, { timestamps: true })

export default mongoose.models.BusinessFeedback || mongoose.model('BusinessFeedback', businessFeedbackSchema)
