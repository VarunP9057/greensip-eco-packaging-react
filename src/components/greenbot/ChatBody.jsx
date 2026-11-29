import { useEffect, useRef } from 'react'
import { useGreenBot } from '../../hooks/useGreenBot.js'
import WelcomeScreen from './WelcomeScreen.jsx'
import ChatMessage from './ChatMessage.jsx'
import TypingIndicator from './TypingIndicator.jsx'

export default function ChatBody() {
  const { messages, loading } = useGreenBot()
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  return (
    <div className="greenbot-body" tabIndex={0} aria-label="Conversation Messages">
      {messages.length === 0 ? (
        <WelcomeScreen />
      ) : (
        messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))
      )}

      {loading && <TypingIndicator />}
      <div ref={endRef} />
    </div>
  )
}
