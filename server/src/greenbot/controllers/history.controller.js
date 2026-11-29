import { getRecentMessages, listUserConversations, getOrCreateConversation } from '../services/conversation.service.js'

export async function getConversationHistory(req, res, next) {
  try {
    const { conversationId } = req.params
    const messages = await getRecentMessages(conversationId, 50)
    res.json({
      conversationId,
      messages,
      count: messages.length,
    })
  } catch (err) {
    next(err)
  }
}

export async function createNewConversation(req, res, next) {
  try {
    const conv = await getOrCreateConversation(null, req.body?.userId || 'guest')
    res.status(201).json(conv)
  } catch (err) {
    next(err)
  }
}

export async function getUserConversations(req, res, next) {
  try {
    const list = await listUserConversations('guest', 20)
    res.json(list)
  } catch (err) {
    next(err)
  }
}

export default { getConversationHistory, createNewConversation, getUserConversations }
