export default function ConversationSidebar({ isOpen, onClose, onSelectConversation, conversations = [] }) {
  if (!isOpen) return null

  return (
    <aside style={{
      position: 'absolute',
      top: 50,
      left: 0,
      width: '100%',
      height: 'calc(100% - 50px)',
      background: '#FAF6EE',
      zIndex: 10,
      padding: 16,
      overflowY: 'auto',
      borderTop: '1px solid #354B32',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h4 style={{ margin: 0, fontSize: 14, color: '#354B32' }}>Past Conversations</h4>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>✕</button>
      </div>
      {conversations.length === 0 ? (
        <p style={{ fontSize: 12, color: '#354B32', opacity: 0.7 }}>No saved conversations found.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {conversations.map((c) => (
            <li
              key={c.conversationId}
              onClick={() => onSelectConversation(c.conversationId)}
              style={{
                padding: '8px 10px',
                border: '1px solid rgba(53, 75, 50, 0.2)',
                borderRadius: 8,
                marginBottom: 6,
                cursor: 'pointer',
                fontSize: 12,
                color: '#354B32',
              }}
            >
              {c.title || c.conversationId}
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
