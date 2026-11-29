import { Router } from 'express'
import { handleChatMessage } from '../controllers/chat.controller.js'
import { getConversationHistory, createNewConversation, getUserConversations } from '../controllers/history.controller.js'
import { submitFeedback } from '../controllers/feedback.controller.js'
import { handleAction } from '../controllers/action.controller.js'
import { validateMessageMiddleware } from '../middleware/validateMessage.js'
import { authenticateChat } from '../middleware/authenticateChat.js'
import { rateLimiter } from '../middleware/rateLimiter.js'

const router = Router()

// Chat endpoint
router.post('/chat', rateLimiter(60), authenticateChat, validateMessageMiddleware, handleChatMessage)

// Conversation history endpoints
router.get('/history/:conversationId', getConversationHistory)
router.post('/history/new', createNewConversation)
router.get('/conversations', getUserConversations)

// Feedback endpoint
router.post('/feedback', submitFeedback)

// Actions endpoint
router.post('/action', handleAction)

export default router
