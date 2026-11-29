import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import { api } from '../api/client.js'
import { formatINR } from '../data/pricing.js'
import { LeafLogo, ShieldIcon, CheckIcon, CartIcon, ArrowIcon } from '../components/Icons.jsx'

export default function OrderConfirmation() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Fire celebratory eco-confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#354B32', '#F3EBDD'],
      })
    } catch {
      // ignore
    }

    // Fetch order from MongoDB backend
    if (id) {
      api
        .getOrder(id)
        .then((data) => {
          setOrder(data)
          setLoading(false)
        })
        .catch((err) => {
          console.error('Failed to fetch order:', err)
          setError('Could not locate order details.')
          setLoading(false)
        })
    }
  }, [id])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <p>Loading your confirmed order details…</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Order Confirmation</h2>
        <p className="muted">Your order has been recorded. Reference: <strong>{id}</strong></p>
        <Link to="/orders" className="btn btn-dark" style={{ marginTop: 20 }}>
          View My Orders
        </Link>
      </div>
    )
  }

  const items = order.items || []

  return (
    <div className="container order-confirmation-page">
      <div className="confirmation-banner card">
        <div className="confirmation-icon-circle">
          <CheckIcon size={44} color="#354B32" />
        </div>
        <span className="pill-tag"><LeafLogo size={16} />Order Confirmed & Persisted in MongoDB</span>
        <h1>Thank You for Choosing GreenSip!</h1>
        <p className="lead">
          Your order has been received and verified. Together, we just prevented single-use plastics from polluting our waterways.
        </p>
        <div className="order-number-pill">
          <span>Order Reference Number:</span>
          <strong>{order.orderNumber}</strong>
        </div>
      </div>

      <div className="confirmation-grid">
        {/* Left: Ordered Items & Timeline */}
        <div className="order-details-pane card">
          <h2>Order Items ({items.length})</h2>
          <div className="receipt-items-list">
            {items.map((it, idx) => (
              <div key={idx} className="receipt-item-row">
                <div className="item-details">
                  <h4>{it.name}</h4>
                  <p className="muted small">
                    {it.size} · {it.material}
                    {it.cap ? ` · ${it.cap} cap` : ''}
                    {it.finish ? ` · ${it.finish}` : ''}
                    {it.closure ? ` · ${it.closure}` : ''}
                    {it.engraving ? ` · “${it.engraving}”` : ''}
                  </p>
                </div>
                <div className="item-qty-price">
                  <span>{formatINR(it.unitPrice)} × {it.qty}</span>
                  <strong>{formatINR(it.total)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="receipt-totals-table">
            <div className="rec-row">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="rec-row">
              <span>Delivery ({order.deliveryMethod})</span>
              <span>{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</span>
            </div>
            {order.discount > 0 && (
              <div className="rec-row discount">
                <span>Discount ({order.discountCode || 'PROMO'})</span>
                <span className="green">- {formatINR(order.discount)}</span>
              </div>
            )}
            <div className="rec-row grand-total">
              <span>Total Paid / Payable</span>
              <strong>{formatINR(order.totalAmount)}</strong>
            </div>
          </div>

          {/* Live Tracker Stages */}
          <div className="tracking-section">
            <h3>Fulfillment & Carbon-Neutral Transit</h3>
            <div className="tracker-timeline">
              {[
                { label: 'Order Placed', done: true, time: 'Just now' },
                { label: 'Crafting & Inspection', done: order.orderStatus !== 'Order Placed', time: 'In progress' },
                { label: 'Dispatched', done: order.orderStatus === 'Dispatched' || order.orderStatus === 'Delivered', time: 'Expected 24h' },
                { label: 'Delivered', done: order.orderStatus === 'Delivered', time: 'Estimated 3–4 days' },
              ].map((step, sIdx) => (
                <div key={sIdx} className={`timeline-node ${step.done ? 'complete' : ''}`}>
                  <div className="node-marker">{step.done ? '✓' : sIdx + 1}</div>
                  <div className="node-text">
                    <strong>{step.label}</strong>
                    <small className="muted">{step.time}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Shipping & Customer Details */}
        <div className="order-meta-pane">
          <div className="card meta-box">
            <h3>Customer & Shipping Details</h3>
            <p><strong>Recipient:</strong> {order.customer?.name}</p>
            <p><strong>Email:</strong> {order.customer?.email}</p>
            <p><strong>Mobile:</strong> {order.customer?.phone}</p>
            <hr className="divider-line" />
            <p><strong>Delivery Address:</strong></p>
            <p className="muted">
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.apartment && `${order.shippingAddress.apartment}, `}
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}<br />
              {order.shippingAddress?.country}
            </p>
            <hr className="divider-line" />
            <p><strong>Payment Method:</strong> {order.paymentMethod} ({order.paymentStatus})</p>
          </div>

          <div className="confirmation-actions">
            <button className="btn btn-outline" onClick={handlePrint} style={{ width: '100%' }}>
              🖨 Download / Print Tax Invoice
            </button>
            <Link to="/orders" className="btn btn-outline" style={{ width: '100%', textAlign: 'center' }}>
              Track All Orders
            </Link>
            <Link to="/shop" className="btn btn-dark" style={{ width: '100%', textAlign: 'center' }}>
              Continue Shopping →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

