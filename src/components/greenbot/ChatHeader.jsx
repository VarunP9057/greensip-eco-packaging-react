import { useGreenBot } from '../../hooks/useGreenBot.js'
import { LeafLogo } from '../Icons.jsx'

export default function ChatHeader() {
  const { isOnline, closeChat, toggleMinimize, startNewChat, isMinimized } = useGreenBot()

  return (
    <header className="greenbot-header">
      <div className="greenbot-header-left">
        <div className="greenbot-avatar-badge">
          <LeafLogo size={18} color="#354B32" />
        </div>
        <div className="greenbot-header-info">
          <span className="greenbot-header-title">GreenBot AI</span>
          <span className="greenbot-status-pill">
            <span className={`greenbot-status-dot ${!isOnline ? 'offline' : ''}`} />
            {isOnline ? 'Active Catalog Grounding' : 'Offline Mode'}
          </span>
        </div>
      </div>

      <div className="greenbot-header-actions">
        <button
          className="greenbot-header-btn"
          onClick={startNewChat}
          title="Start New Conversation"
          aria-label="Start New Conversation"
        >
          ＋ New
        </button>
        <button
          className="greenbot-header-btn"
          onClick={toggleMinimize}
          title={isMinimized ? 'Expand' : 'Minimize'}
          aria-label="Minimize Chat"
        >
          {isMinimized ? '▢' : '—'}
        </button>
        <button
          className="greenbot-header-btn"
          onClick={closeChat}
          title="Close Chat"
          aria-label="Close Chat"
        >
          ✕
        </button>
      </div>
    </header>
  )
}
