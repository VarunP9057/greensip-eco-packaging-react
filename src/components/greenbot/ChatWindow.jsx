import { useGreenBot } from '../../hooks/useGreenBot.js'
import ChatHeader from './ChatHeader.jsx'
import ChatBody from './ChatBody.jsx'
import ChatInput from './ChatInput.jsx'

export default function ChatWindow() {
  const { isOpen, isMinimized } = useGreenBot()

  if (!isOpen) return null

  return (
    <div
      className={`greenbot-window-wrap ${isMinimized ? 'minimized' : ''}`}
      role="dialog"
      aria-label="GreenBot AI Assistant"
      aria-modal="true"
    >
      <ChatHeader />
      {!isMinimized && (
        <>
          <ChatBody />
          <ChatInput />
        </>
      )}
    </div>
  )
}
