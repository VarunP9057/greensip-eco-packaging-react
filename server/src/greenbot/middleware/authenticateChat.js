import crypto from 'crypto'

export function authenticateChat(req, res, next) {
  // Support optional session token or anonymous conversation ID
  let conversationId = req.headers['x-conversation-id'] || req.body?.conversationId || req.query?.conversationId
  if (!conversationId) {
    conversationId = `conv-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
  }
  req.conversationId = conversationId
  next()
}

export default authenticateChat
