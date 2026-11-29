import { useState, useEffect, useCallback } from 'react'
import greenbotApi from '../services/greenbotApi.js'

export function useChatHistory(conversationId) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  const loadHistory = useCallback(async (id) => {
    if (!id) return
    setLoading(true)
    try {
      const res = await greenbotApi.getHistory(id)
      setHistory(res.messages || [])
    } catch (e) {
      console.warn('Could not load chat history:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (conversationId) {
      loadHistory(conversationId)
    }
  }, [conversationId, loadHistory])

  return { history, setHistory, loading, reloadHistory: () => loadHistory(conversationId) }
}

export default useChatHistory
