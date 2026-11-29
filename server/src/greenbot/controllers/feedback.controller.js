import ChatFeedback from '../models/ChatFeedback.js'
import Message from '../models/Message.js'

export async function submitFeedback(req, res, next) {
  try {
    const { messageId, conversationId, rating, comment } = req.body
    if (!messageId || !rating || !['up', 'down'].includes(rating)) {
      return res.status(400).json({ error: 'messageId and valid rating (up/down) are required' })
    }

    const feedback = await ChatFeedback.create({
      messageId,
      conversationId: conversationId || 'unknown',
      rating,
      comment: comment || '',
    })

    // Update message record
    try {
      await Message.updateOne({ messageId }, { feedback: rating })
    } catch {
      // Ignore if in-memory
    }

    res.json({ success: true, feedback })
  } catch (err) {
    next(err)
  }
}

export default { submitFeedback }
