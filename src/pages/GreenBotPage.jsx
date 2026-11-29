import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import greenbotApi from '../services/greenbotApi.js'
import { LeafLogo, CartIcon, ArrowIcon, ShieldIcon } from '../components/Icons.jsx'
import ProductCarousel from '../components/greenbot/ProductCarousel.jsx'
import ProductComparison from '../components/greenbot/ProductComparison.jsx'
import ActionCard from '../components/greenbot/ActionCard.jsx'
import SourceReferences from '../components/greenbot/SourceReferences.jsx'
import FeedbackButtons from '../components/greenbot/FeedbackButtons.jsx'
import { DEFAULT_SUGGESTED_PROMPTS } from '../utils/chatConstants.js'

export default function GreenBotPage() {
  const { addToCart } = useOrders()
  const [messages, setMessages] = useState([
    {
      id: 'welcome-0',
      sender: 'bot',
      text: `Hey! Welcome to GreenSip 🌿

I'm GreenBot, your AI assistant. Ask me anything about GreenSip, our products, customization, sustainability, orders, or our website.`,
      products: [],
      sources: [],
      actions: [],
      comparison: null,
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = async (customText) => {
    const q = customText || input
    if (!q.trim() || loading) return

    const userMsg = { id: `user-${Date.now()}`, sender: 'user', text: q }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await greenbotApi.sendMessage(q)
      setMessages((prev) => [
        ...prev,
        {
          id: res.messageId || `bot-${Date.now()}`,
          sender: 'bot',
          text: res.reply,
          products: res.products || [],
          sources: res.sources || [],
          actions: res.actions || [],
          comparison: res.comparison || null,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: 'I encountered an error contacting the circular database. Please check your query or browse our Shop All page.',
          products: [],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container greenbot-page" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <header className="page-header" style={{ marginBottom: 24, textAlign: 'center' }}>
        <span className="pill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <LeafLogo size={16} /> AI Assistant 3.0: GreenBot AI
        </span>
        <h1 style={{ color: '#354B32', margin: '12px 0 6px' }}>GreenBot AI Conversational Shopping</h1>
        <p className="lead" style={{ maxWidth: 640, margin: '0 auto', color: '#354B32', opacity: 0.85 }}>
          Intelligent shopping assistant grounded directly in our verified product catalog, 20 website pages, and circular sustainability database.
        </p>
      </header>

      <div className="card greenbot-main-card" style={{ maxWidth: 840, margin: '0 auto', background: '#F3EBDD', border: '1.5px solid #354B32', borderRadius: 20, overflow: 'hidden' }}>
        {/* Chat History Viewport */}
        <div style={{ height: 480, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {messages.map((m) => (
            <div key={m.id} className={`bot-chat-row ${m.sender}`} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div className="chat-avatar" style={{ width: 36, height: 36, borderRadius: '50%', background: '#354B32', color: '#F3EBDD', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {m.sender === 'bot' ? <LeafLogo size={20} color="#F3EBDD" /> : '👤'}
              </div>
              <div className="chat-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{
                  background: m.sender === 'bot' ? '#FAF6EE' : '#354B32',
                  color: m.sender === 'bot' ? '#354B32' : '#F3EBDD',
                  padding: '14px 18px',
                  borderRadius: 16,
                  border: m.sender === 'bot' ? '1px solid rgba(53, 75, 50, 0.2)' : 'none',
                  fontSize: 14,
                  lineHeight: 1.55,
                  whiteSpace: 'pre-wrap',
                }}>
                  {m.text}

                  {/* Grounded Products */}
                  {m.products?.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <ProductCarousel products={m.products} />
                    </div>
                  )}

                  {/* Comparisons */}
                  {m.comparison && (
                    <div style={{ marginTop: 10 }}>
                      <ProductComparison comparison={m.comparison} />
                    </div>
                  )}

                  {/* Action Cards */}
                  {m.actions?.length > 0 && (
                    <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {m.actions.map((act, i) => (
                        <ActionCard key={i} action={act} />
                      ))}
                    </div>
                  )}

                  {/* Sources */}
                  {m.sources?.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <SourceReferences sources={m.sources} />
                    </div>
                  )}
                </div>

                {m.sender === 'bot' && (
                  <FeedbackButtons messageId={m.id} currentFeedback={m.feedback} />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="bot-chat-row bot" style={{ display: 'flex', gap: 12 }}>
              <div className="chat-avatar" style={{ width: 36, height: 36, borderRadius: '50%', background: '#354B32', color: '#F3EBDD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LeafLogo size={20} color="#F3EBDD" />
              </div>
              <div style={{ background: '#FAF6EE', border: '1px solid rgba(53, 75, 50, 0.2)', padding: '10px 16px', borderRadius: 16, color: '#354B32' }}>
                <span>●</span> <span>●</span> <span>●</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div style={{ padding: '10px 20px', borderTop: '1px solid rgba(53, 75, 50, 0.15)', background: '#FAF6EE', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {DEFAULT_SUGGESTED_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              className="chip"
              onClick={() => handleSend(prompt)}
              style={{
                background: '#F3EBDD',
                border: '1px solid #354B32',
                color: '#354B32',
                borderRadius: 20,
                padding: '6px 12px',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          style={{ padding: '14px 20px', background: '#F3EBDD', borderTop: '1px solid #354B32', display: 'flex', gap: 10 }}
        >
          <input
            type="text"
            placeholder="Type your question (e.g. Compare glass vs paper, or show bottles under ₹500)…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{
              flex: 1,
              padding: '12px 18px',
              borderRadius: 24,
              border: '1.5px solid #354B32',
              background: '#FAF6EE',
              color: '#354B32',
              fontSize: 14,
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            style={{
              padding: '0 24px',
              borderRadius: 24,
              background: '#354B32',
              color: '#F3EBDD',
              border: 'none',
              fontWeight: 600,
              cursor: !input.trim() || loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              opacity: !input.trim() || loading ? 0.6 : 1,
            }}
          >
            Send Message <ArrowIcon size={16} />
          </button>
        </form>
      </div>
    </div>
  )
}
