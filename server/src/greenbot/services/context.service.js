import { getRecentMessages } from './conversation.service.js'

/**
 * Context Service
 * Formats dialogue history and maintains multi-turn context memory.
 */
export async function buildDialogueContext(conversationId) {
  const recent = await getRecentMessages(conversationId, 6)
  if (!recent || recent.length === 0) {
    return {
      formattedHistory: '',
      turnCount: 0,
      recentMessages: [],
    }
  }

  const formattedHistory = recent
    .map((m) => `${m.sender.toUpperCase()}: ${m.text}`)
    .join('\n')

  return {
    formattedHistory,
    turnCount: recent.length,
    recentMessages: recent,
  }
}

export default { buildDialogueContext }
