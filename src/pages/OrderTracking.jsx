import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/client.js'
import { useOrders } from '../context/OrdersContext.jsx'
import { formatINR } from '../data/pricing.js'
import { LeafLogo, ShieldIcon, CheckIcon, ArrowIcon } from '../components/Icons.jsx'

export default function OrderTracking() {
  const [params] = useSearchParams()
  const initialLookup = params.get('num') || ''
  const [lookupQuery, setLookupQuery] = useState(initialLookup)
  const [trackedOrder, setTrackedOrder] = useState(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  const { orders, refreshOrders, loading: ordersLoading, addToCart } = useOrders()

  useEffect(() => {
    refreshOrders()
    if (initialLookup) {
      handleTrack(initialLookup)
    }
  }, [initialLookup, refreshOrders])

  const handleTrack = async (numToSearch) => {
    const q = (numToSearch || lookupQuery).trim().toUpperCase()
    if (!q) return
    setLookupLoading(true)
    setLookupError('')
    setTrackedOrder(null)

    try {
      const data = await api.getOrder(q)
      setTrackedOrder(data)
    } catch {
      setLookupError(`No order found matching "${q}". Please check the order reference number.`)
    } finally {
      setLookupLoading(false)
    }
  }

  const handleReorder = (item) => {
    addToCart({
      productId: item.productId || 'paper-bottle',
      item: item.name,
      name: item.name,
      size: item.size,
      qty: item.qty || 1,
    })
  }

  return (
    <div className="container orders-tracking-page">
      <header className="page-header">
        <span className="pill-tag"><LeafLogo size={16} />Order History & Live Tracking</span>
        <h1>My Orders & Carbon-Neutral Tracking</h1>
        <p className="lead">
          Track fulfillment status, view detailed tax receipts, and trace your environmental plastic-savings journey.
        </p>
      </header>

      {/* Tracker Lookup Bar */}
      <div className="card tracker-lookup-card">
        <h3>Track an Order</h3>
        <p className="muted small">Enter your GreenSip Order Number (e.g. GS-2026-8492)</p>
        <form
          className="tracker-input-row"
          onSubmit={(e) => {
            e.preventDefault()
            handleTrack()
          }}
        >
          <input
            type="text"
            placeholder="GS-2026-XXXX"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-dark" disabled={lookupLoading}>
            {lookupLoading ? 'Searching…' : 'Track Order'}
          </button>
        </form>

        {lookupError && <p className="error" style={{ marginTop: 12 }}>{lookupError}</p>}

        {trackedOrder && (
          <div className="tracked-result-box">
            <div className="tracked-head">
              <div>
                <span className="order-pill">{trackedOrder.orderNumber}</span>
                <h4>{trackedOrder.customer?.name} · {formatINR(trackedOrder.totalAmount)}</h4>
                <p className="small muted">
                  Placed on {new Date(trackedOrder.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <span className="status-badge">{trackedOrder.orderStatus}</span>
            </div>

            {/* Live Timeline */}
            <div className="tracker-timeline-h">
              {['Order Placed', 'Crafting & Quality Check', 'Dispatched', 'Delivered'].map((step, idx) => {
                const isCurrent = trackedOrder.orderStatus === step
                const isPast =
                  step === 'Order Placed' ||
                  (step === 'Crafting & Quality Check' && trackedOrder.orderStatus !== 'Order Placed') ||
                  (step === 'Dispatched' && (trackedOrder.orderStatus === 'Dispatched' || trackedOrder.orderStatus === 'Delivered')) ||
                  (step === 'Delivered' && trackedOrder.orderStatus === 'Delivered')

                return (
                  <div key={idx} className={`node-h ${isPast ? 'active' : ''} ${isCurrent ? 'current' : ''}`}>
                    <div className="dot-h">{isPast ? '✓' : idx + 1}</div>
                    <span>{step}</span>
                  </div>
                )
              })}
            </div>

            <div className="tracked-items-preview">
              {(trackedOrder.items || []).map((it, i) => (
                <div key={i} className="tracked-item-pill">
                  <span>{it.name} ({it.size}) × {it.qty}</span>
                  <button className="chip small" onClick={() => handleReorder(it)}>
                    + Reorder
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Orders List from MongoDB */}
      <section className="orders-list-section">
        <h2>Recent Saved Orders</h2>
        {ordersLoading ? (
          <p>Connecting to MongoDB and loading your order history…</p>
        ) : orders.length === 0 ? (
          <div className="card empty-orders">
            <p>No orders found yet.</p>
            <p className="muted small">When you complete checkout, your persistent orders will appear here automatically.</p>
            <Link to="/shop" className="btn btn-dark" style={{ marginTop: 16 }}>
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="orders-cards-list">
            {orders.map((ord) => (
              <div key={ord.id || ord._id} className="card order-history-card">
                <div className="ord-card-top">
                  <div>
                    <span className="order-pill">{ord.orderNumber || `ORD-${ord.id}`}</span>
                    <h3>{ord.customer?.name || ord.customer || 'Guest Customer'}</h3>
                    <p className="muted small">
                      {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                      {ord.customer?.email ? ` · ${ord.customer.email}` : ''}
                    </p>
                  </div>
                  <div className="ord-price-status">
                    <span className="ord-amount">{formatINR(ord.totalAmount || ord.total || 0)}</span>
                    <span className="status-badge">{ord.orderStatus || 'Order Placed'}</span>
                  </div>
                </div>

                <div className="ord-items-summary">
                  {ord.items && ord.items.length > 0 ? (
                    ord.items.map((it, i) => (
                      <div key={i} className="ord-summary-line">
                        <span>• {it.name} ({it.size}){it.cap ? ` · ${it.cap} cap` : ''} × {it.qty}</span>
                        <span>{formatINR(it.total)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="ord-summary-line">
                      <span>• {ord.item || 'Custom Paper Bottle'} ({ord.size || '500 ml'}) × {ord.qty || 1}</span>
                      <span>{formatINR(ord.total || 18)}</span>
                    </div>
                  )}
                </div>

                <div className="ord-card-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => {
                      setTrackedOrder(ord)
                      window.scrollTo({ top: 120, behavior: 'smooth' })
                    }}
                  >
                    View Status Details
                  </button>
                  <Link to={`/order-confirmation/${ord.orderNumber || ord.id}`} className="btn btn-dark">
                    View Receipt →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

