import { createContext, useState, useEffect, useCallback, useRef } from 'react'
import greenbotApi from '../services/greenbotApi.js'
import { LOCAL_STORAGE_CONVERSATION_KEY, LOCAL_STORAGE_HISTORY_KEY } from '../utils/chatConstants.js'

export const GreenBotContext = createContext(null)

export function GreenBotProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const [conversationId, setConversationId] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_CONVERSATION_KEY) || `conv-${Date.now()}`
    } catch {
      return `conv-${Date.now()}`
    }
  })

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // Save conversationId & messages
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CONVERSATION_KEY, conversationId)
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(messages))
    } catch (e) {
      console.warn('Storage sync error:', e)
    }
  }, [conversationId, messages])

  // Periodic health check
  useEffect(() => {
    let mounted = true
    const check = async () => {
      const res = await greenbotApi.checkHealth()
      if (mounted) setIsOnline(Boolean(res.online))
    }
    check()
    const timer = setInterval(check, 30000)
    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [])

  // Send message
  const sendMessage = useCallback(async (text) => {
    const q = (text || '').trim()
    if (!q || loading) return

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: q,
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const res = await greenbotApi.sendMessage(q, conversationId)

      const botMsg = {
        id: res.messageId || `bot-${Date.now()}`,
        sender: 'bot',
        text: res.reply,
        intent: res.intent,
        products: res.products || [],
        sources: res.sources || [],
        actions: res.actions || [],
        comparison: res.comparison || null,
        suggestions: res.suggestions || [],
        createdAt: res.createdAt || new Date().toISOString(),
      }

      setMessages((prev) => [...prev, botMsg])

      if (!isOpen) {
        setUnreadCount((c) => c + 1)
      }
    } catch (err) {
      console.error('GreenBot API Error:', err)
      const errorMsg = {
        id: `err-${Date.now()}`,
        sender: 'bot',
        text: 'I am momentarily having trouble connecting to the circular database. Please feel free to ask again or browse our collections.',
        products: [],
        sources: [],
        actions: [],
        suggestions: ['Show me all bottle collections', 'What is GreenSip?'],
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }, [conversationId, loading, isOpen])

  // Start a new chat
  const startNewChat = useCallback(async () => {
    const newId = `conv-${Date.now()}`
    setConversationId(newId)
    setMessages([])
    setUnreadCount(0)
    try {
      localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY)
    } catch {}
  }, [])

  const openChat = useCallback(() => {
    setIsOpen(true)
    setIsMinimized(false)
    setUnreadCount(0)
  }, [])

  const closeChat = useCallback(() => {
    setIsOpen(false)
  }, [])

  const toggleMinimize = useCallback(() => {
    setIsMinimized((m) => !m)
  }, [])

  const submitFeedback = useCallback(async (messageId, rating) => {
    try {
      await greenbotApi.submitFeedback(messageId, conversationId, rating)
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, feedback: rating } : m))
      )
    } catch (e) {
      console.warn('Feedback submission failed:', e)
    }
  }, [conversationId])

  return (
    <GreenBotContext.Provider
      value={{
        isOpen,
        isMinimized,
        isOnline,
        loading,
        unreadCount,
        conversationId,
        messages,
        sendMessage,
        startNewChat,
        openChat,
        closeChat,
        toggleMinimize,
        submitFeedback,
      }}
    >
      {children}
    </GreenBotContext.Provider>
  )
}

export default GreenBotProvider
