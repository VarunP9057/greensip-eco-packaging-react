import mongoose from 'mongoose'
import Conversation from '../models/Conversation.js'
import Message from '../models/Message.js'
import crypto from 'crypto'

const memoryConversations = new Map()
const memoryMessages = new Map()

/**
 * Conversation Service
 * Manages conversation sessions and message history in MongoDB with in-memory fallback.
 */
export async function getOrCreateConversation(conversationId, userId = 'guest') {
  const id = conversationId || `conv-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
  if (mongoose.connection.readyState === 1) {
    try {
      let conv = await Conversation.findOne({ conversationId: id })
      if (!conv) {
        conv = await Conversation.create({
          conversationId: id,
          userId,
          title: 'New Conversation',
        })
      }
      return conv
    } catch (err) {
      console.warn('[ConversationService] Warning retrieving conversation from DB:', err.message)
    }
  }

  // Memory fallback
  if (!memoryConversations.has(id)) {
    memoryConversations.set(id, { conversationId: id, userId, title: 'New Conversation', createdAt: new Date() })
  }
  return memoryConversations.get(id)
}

export async function getRecentMessages(conversationId, limit = 8) {
  if (!conversationId) return []
  if (mongoose.connection.readyState === 1) {
    try {
      const msgs = await Message.find({ conversationId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean()
      return msgs.reverse()
    } catch (err) {
      console.warn('[ConversationService] Warning loading messages from DB:', err.message)
    }
  }

  // Memory fallback
  const list = memoryMessages.get(conversationId) || []
  return list.slice(-limit)
}

export async function saveMessage({ conversationId, sender, text, intent, products = [], sources = [], actions = [], comparison = null }) {
  const messageId = `msg-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
  if (mongoose.connection.readyState === 1) {
    try {
      const msg = await Message.create({
        conversationId,
        messageId,
        sender,
        text,
        intent,
        products,
        sources,
        actions,
        comparison,
      })
      return msg
    } catch (err) {
      console.warn('[ConversationService] Failed to persist message to DB:', err.message)
    }
  }

  // Memory fallback
  const msgObj = {
    messageId,
    conversationId,
    sender,
    text,
    intent,
    products,
    sources,
    actions,
    comparison,
    createdAt: new Date(),
  }
  if (!memoryMessages.has(conversationId)) {
    memoryMessages.set(conversationId, [])
  }
  memoryMessages.get(conversationId).push(msgObj)
  return msgObj
}

export async function listUserConversations(userId = 'guest', limit = 10) {
  try {
    return await Conversation.find({ status: 'active' })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean()
  } catch {
    return []
  }
}

export default { getOrCreateConversation, getRecentMessages, saveMessage, listUserConversations }
