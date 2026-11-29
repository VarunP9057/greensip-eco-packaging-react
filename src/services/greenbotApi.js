import { API_URL } from '../config.js'

const API_BASE = API_URL || 'http://localhost:3001'

export const greenbotApi = {
  async sendMessage(message, conversationId = null) {
    const res = await fetch(`${API_BASE}/api/greenbot/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, conversationId }),
    })
    if (!res.ok) {
      throw new Error(`GreenBot request failed with status ${res.status}`)
    }
    return await res.json()
  },

  async getHistory(conversationId) {
    if (!conversationId) return { messages: [] }
    const res = await fetch(`${API_BASE}/api/greenbot/history/${conversationId}`)
    if (!res.ok) return { messages: [] }
    return await res.json()
  },

  async createNewConversation() {
    const res = await fetch(`${API_BASE}/api/greenbot/history/new`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    if (!res.ok) return { conversationId: `conv-${Date.now()}` }
    return await res.json()
  },

  async submitFeedback(messageId, conversationId, rating, comment = '') {
    const res = await fetch(`${API_BASE}/api/greenbot/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId, conversationId, rating, comment }),
    })
    return await res.json()
  },

  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`)
      if (!res.ok) return { online: false }
      const data = await res.json()
      return { online: true, ...data }
    } catch {
      return { online: false }
    }
  },
}

export default greenbotApi
