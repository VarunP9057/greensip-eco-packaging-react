import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { api } from '../api/client.js'
import { LeafLogo, CartIcon, ArrowIcon } from './Icons.jsx'
import { formatINR } from '../data/pricing.js'

export default function GreenBotWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am GreenBot, your sustainable shopping assistant. How can I help you choose the best eco-friendly drinkware today?',
      products: [],
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { addToCart } = useOrders()
  const endRef = useRef(null)

  const quickPrompts = [
    'Suggest gifts under ₹500',
    'Compare paper vs glass',
    'Best bottle for college',
    'Edible cups for hot coffee',
  ]

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open])

  const handleSend = async (textToSend) => {
    const q = textToSend || input
    if (!q.trim() || loading) return

    const userMsg = { sender: 'user', text: q }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await api.askGreenBot(q)
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          products: res.products || [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'I am here to help! Try asking about paper bottles, glass tumblers or zero-waste edible cups.',
          products: [],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = (p) => {
    addToCart({
      productId: p.id,
      item: p.name,
      name: p.name,
      material: p.material,
      size: p.size,
      qty: 1,
    })
  }

  return (
    <aside className="greenbot-widget" aria-label="GreenBot AI Assistant">
      {/* Floating Toggle Pill */}
      {!open && (
        <button
          className="greenbot-pill-trigger"
          onClick={() => setOpen(true)}
          aria-label="Open GreenBot Shopping Assistant"
        >
          <span className="bot-indicator-dot" />
          <LeafLogo size={22} color="#F3EBDD" />
          <span>Ask GreenBot AI</span>
        </button>
      )}

      {/* Floating Chat Drawer */}
      {open && (
        <div className="greenbot-window card" role="dialog" aria-modal="true" aria-label="GreenBot Chat">
          <header className="greenbot-header">
            <div className="bot-title">
              <span className="bot-avatar">
                <LeafLogo size={20} color="#354B32" />
              </span>
              <div>
                <h4>GreenBot AI</h4>
                <span className="bot-status-tag">Catalog-Grounded Assistant</span>
              </div>
            </div>
            <div className="header-actions">
              <Link to="/greenbot" className="popout-link" title="Full Page Assistant" onClick={() => setOpen(false)}>
                ⤢ Full
              </Link>
              <button className="close-btn" onClick={() => setOpen(false)} aria-label="Close GreenBot">
                ✕
              </button>
            </div>
          </header>

          <div className="greenbot-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`bot-msg ${m.sender}`}>
                {m.sender === 'bot' && (
                  <span className="msg-avatar">
                    <LeafLogo size={14} color="#354B32" />
                  </span>
                )}
                <div className="msg-bubble">
                  <p style={{ whiteSpace: 'pre-line' }}>{m.text}</p>
                  {m.products && m.products.length > 0 && (
                    <div className="bot-products-list">
                      {m.products.map((p) => (
                        <div key={p.id} className="bot-product-chip">
                          <div className="chip-info">
                            <strong>{p.name}</strong>
                            <span>From {formatINR(p.priceFrom)} · {p.material}</span>
                          </div>
                          <div className="chip-actions">
                            <Link to={`/product/${p.id}`} className="chip-btn" onClick={() => setOpen(false)}>
                              View
                            </Link>
                            <button
                              className="chip-btn primary"
                              onClick={() => handleAddProduct(p)}
                              title="Add to cart"
                            >
                              <CartIcon size={14} /> Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="bot-msg bot">
                <span className="msg-avatar"><LeafLogo size={14} color="#354B32" /></span>
                <div className="msg-bubble loading-dots">
                  <span>●</span><span>●</span><span>●</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          <div className="quick-prompts-bar">
            {quickPrompts.map((p, i) => (
              <button key={i} className="prompt-pill" onClick={() => handleSend(p)}>
                {p}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            className="greenbot-input-bar"
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
          >
            <input
              type="text"
              placeholder="Ask about materials, budget, or drinkware…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="send-btn" disabled={!input.trim() || loading} aria-label="Send">
              <ArrowIcon size={18} />
            </button>
          </form>
        </div>
      )}
    </aside>
  )
}

