import { useState, useRef, useEffect } from 'react'
import { useGreenBot } from '../../hooks/useGreenBot.js'
import { ArrowIcon } from '../Icons.jsx'

export default function ChatInput() {
  const [input, setInput] = useState('')
  const { sendMessage, loading } = useGreenBot()
  const textareaRef = useRef(null)

  const handleSend = () => {
    if (!input.trim() || loading) return
    sendMessage(input)
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (e) => {
    setInput(e.target.value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }

  return (
    <form className="greenbot-input-form" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
      <textarea
        ref={textareaRef}
        rows={1}
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Ask about materials, bottles, orders..."
        className="greenbot-input"
        disabled={loading}
      />
      <button
        type="submit"
        className="greenbot-send-btn"
        disabled={!input.trim() || loading}
        aria-label="Send Message"
      >
        <ArrowIcon size={16} color="#F3EBDD" />
      </button>
    </form>
  )
}
