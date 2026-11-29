import { useGreenBot } from '../../hooks/useGreenBot.js'
import { LeafLogo } from '../Icons.jsx'

export default function GreenBotButton() {
  const { openChat, unreadCount, isOnline } = useGreenBot()

  return (
    <button
      className="greenbot-launcher"
      onClick={openChat}
      aria-label="Ask GreenBot AI Assistant"
      title="Ask GreenBot AI Assistant"
    >
      <span className={`greenbot-launcher-dot ${!isOnline ? 'offline' : ''}`} />
      <LeafLogo size={20} color="#F3EBDD" />
      <span>Ask GreenBot AI</span>
      {unreadCount > 0 && <span className="greenbot-launcher-badge">{unreadCount}</span>}
    </button>
  )
}
