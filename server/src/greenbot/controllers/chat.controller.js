import { detectIntent } from '../services/intent.service.js'
import { buildRAGContext } from '../services/rag.service.js'
import { routeToolExecution } from '../services/toolRouter.service.js'
import { generateResponse } from '../services/response.service.js'
import { getOrCreateConversation, saveMessage, getRecentMessages } from '../services/conversation.service.js'

export async function handleChatMessage(req, res, next) {
  try {
    const { message, conversationId } = req.validatedChat
    const convId = conversationId || req.conversationId

    // 1. Ensure conversation session exists
    await getOrCreateConversation(convId)

    // 2. Fetch recent conversation dialogue history
    const recentMessages = await getRecentMessages(convId, 6)

    // 3. Save incoming user message
    await saveMessage({
      conversationId: convId,
      sender: 'user',
      text: message,
    })

    // 4. Intent classification (Strict: "Hi" -> GREETING with needsProductSearch = false!)
    const intentResult = await detectIntent(message, recentMessages)

    // 5. Execute tool if needed
    const toolResult = await routeToolExecution(intentResult, message)

    // 6. Build RAG context (retrieval + product search)
    const ragContext = await buildRAGContext(message, intentResult)

    // 7. Generate grounded response
    const botReply = await generateResponse({
      userMessage: message,
      intentResult,
      ragContext,
      toolResult,
      conversationHistory: recentMessages,
    })

    // 8. Persist bot message to DB
    const savedBotMsg = await saveMessage({
      conversationId: convId,
      sender: 'bot',
      text: botReply.reply,
      intent: botReply.intent,
      products: botReply.products,
      sources: botReply.sources,
      actions: botReply.actions,
      comparison: botReply.comparison,
    })

    // 9. Send structured response
    res.json({
      conversationId: convId,
      messageId: savedBotMsg.messageId,
      reply: botReply.reply,
      intent: botReply.intent,
      products: botReply.products,
      sources: botReply.sources,
      actions: botReply.actions,
      comparison: botReply.comparison,
      suggestions: botReply.suggestions,
      createdAt: savedBotMsg.createdAt,
    })
  } catch (err) {
    next(err)
  }
}

export default { handleChatMessage }
