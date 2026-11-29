import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { formatINR } from '../data/pricing.js'
import { LeafLogo, ShieldIcon, CartIcon, CheckIcon, ArrowIcon } from '../components/Icons.jsx'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, cartSubtotal, placeOrder, notify } = useOrders()

  // Customer details
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
  })

  // Shipping address
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  })

  // Delivery method
  const [deliveryMethod, setDeliveryMethod] = useState('Standard Carbon-Neutral')

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('COD')

  // Discount coupon
  const [discountCode, setDiscountCode] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState(0)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')

  // Order notes
  const [notes, setNotes] = useState('')

  // State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  // Compute estimates for frontend display (server will authoritatively re-verify)
  const deliveryFee =
    cartSubtotal >= (deliveryMethod === 'Express Green Delivery' ? 999 : 499)
      ? 0
      : deliveryMethod === 'Express Green Delivery'
      ? 80
      : deliveryMethod === 'Zero-Waste Cycle Courier'
      ? 60
      : 40

  const estimatedTotal = Math.max(0, cartSubtotal + deliveryFee - appliedDiscount)

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    setCouponError('')
    setCouponSuccess('')
    const code = discountCode.trim().toUpperCase()
    if (!code) return

    if (code === 'GREENSIP10') {
      if (cartSubtotal < 200) {
        setCouponError('Minimum order amount for GREENSIP10 is ₹200')
        return
      }
      const disc = Math.round(cartSubtotal * 0.1)
      setAppliedDiscount(disc)
      setCouponSuccess('10% Eco Discount applied!')
    } else if (code === 'ZEROPLASTIC') {
      if (cartSubtotal < 300) {
        setCouponError('Minimum order amount for ZEROPLASTIC is ₹300')
        return
      }
      setAppliedDiscount(50)
      setCouponSuccess('₹50 Earth Day Credit applied!')
    } else {
      setCouponError('Invalid promo code. Try GREENSIP10 or ZEROPLASTIC.')
    }
  }

  const validate = () => {
    const err = {}
    if (!customer.name.trim()) err.name = 'Full name is required'
    if (!customer.email.trim() || !/^\S+@\S+\.\S+$/.test(customer.email)) err.email = 'Valid email is required'
    if (!customer.phone.trim() || !/^\d{10}$/.test(customer.phone.replace(/\D/g, ''))) err.phone = 'Valid 10-digit mobile number required'
    if (!shippingAddress.street.trim()) err.street = 'Street address is required'
    if (!shippingAddress.city.trim()) err.city = 'City is required'
    if (!shippingAddress.state.trim()) err.state = 'State is required'
    if (!shippingAddress.postalCode.trim() || !/^\d{6}$/.test(shippingAddress.postalCode.replace(/\D/g, ''))) err.postalCode = 'Valid 6-digit PIN code is required'

    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (cart.length === 0) {
      notify('Your cart is empty.')
      return
    }

    if (!validate()) {
      notify('Please resolve the highlighted errors.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await placeOrder({
        customer,
        shippingAddress,
        deliveryMethod,
        discountCode: couponSuccess ? discountCode.trim().toUpperCase() : '',
        paymentMethod,
        notes,
      })

      if (result && result.orderNumber) {
        navigate(`/order-confirmation/${result.orderNumber}`)
      } else {
        throw new Error('Order number missing in server confirmation')
      }
    } catch (err) {
      console.error('Order placement failed:', err)
      // Error is already alerted by notify
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Your Cart is Empty</h2>
        <p className="muted">Please add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="btn btn-dark" style={{ marginTop: 20 }}>
          Browse Catalog
        </Link>
      </div>
    )
  }

  return (
    <div className="container checkout-page">
      <header className="checkout-header">
        <span className="pill-tag"><ShieldIcon size={16} />Encrypted Climate-Neutral Checkout</span>
        <h1>Complete Your Sustainable Order</h1>
      </header>

      <form className="checkout-layout" onSubmit={handlePlaceOrder} noValidate>
        {/* Left Form Column */}
        <div className="checkout-main">
          {/* Step 1: Customer Contact */}
          <section className="card checkout-step">
            <div className="step-title-row">
              <span className="step-num">1</span>
              <h2>Contact Information</h2>
            </div>
            <div className="form-grid two-col">
              <div className="field">
                <label htmlFor="chk-name">Full Name *</label>
                <input
                  id="chk-name"
                  type="text"
                  placeholder="e.g. Varun Pawar"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="chk-email">Email Address (for order tracking) *</label>
                <input
                  id="chk-email"
                  type="email"
                  placeholder="name@example.com"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="chk-phone">Mobile Phone (for delivery SMS) *</label>
              <input
                id="chk-phone"
                type="tel"
                placeholder="10-digit mobile number"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              />
              {errors.phone && <span className="error">{errors.phone}</span>}
            </div>
          </section>

          {/* Step 2: Shipping Address */}
          <section className="card checkout-step">
            <div className="step-title-row">
              <span className="step-num">2</span>
              <h2>Delivery Address</h2>
            </div>
            <div className="field">
              <label htmlFor="chk-street">House / Flat / Street Address *</label>
              <input
                id="chk-street"
                type="text"
                placeholder="e.g. Flat 402, Green Meadows, 12th Main"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
              />
              {errors.street && <span className="error">{errors.street}</span>}
            </div>
            <div className="form-grid three-col">
              <div className="field">
                <label htmlFor="chk-city">City *</label>
                <input
                  id="chk-city"
                  type="text"
                  placeholder="Bengaluru"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                />
                {errors.city && <span className="error">{errors.city}</span>}
              </div>
              <div className="field">
                <label htmlFor="chk-state">State *</label>
                <input
                  id="chk-state"
                  type="text"
                  placeholder="Karnataka"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                />
                {errors.state && <span className="error">{errors.state}</span>}
              </div>
              <div className="field">
                <label htmlFor="chk-pin">PIN Code *</label>
                <input
                  id="chk-pin"
                  type="text"
                  maxLength={6}
                  placeholder="560001"
                  value={shippingAddress.postalCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                />
                {errors.postalCode && <span className="error">{errors.postalCode}</span>}
              </div>
            </div>
          </section>

          {/* Step 3: Delivery Method */}
          <section className="card checkout-step">
            <div className="step-title-row">
              <span className="step-num">3</span>
              <h2>Climate-Neutral Delivery</h2>
            </div>
            <div className="delivery-options-grid">
              <label className={`delivery-card ${deliveryMethod === 'Standard Carbon-Neutral' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="Standard Carbon-Neutral"
                  checked={deliveryMethod === 'Standard Carbon-Neutral'}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                />
                <div>
                  <strong>Standard Carbon-Neutral Delivery</strong>
                  <p className="small muted">3–5 business days in 100% plastic-free recycled paper packaging</p>
                </div>
                <span className="delivery-price">
                  {cartSubtotal >= 499 ? 'FREE' : '₹40'}
                </span>
              </label>

              <label className={`delivery-card ${deliveryMethod === 'Express Green Delivery' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="Express Green Delivery"
                  checked={deliveryMethod === 'Express Green Delivery'}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                />
                <div>
                  <strong>Express Green Air Courier</strong>
                  <p className="small muted">1–2 business days via carbon-offset priority air logistics</p>
                </div>
                <span className="delivery-price">
                  {cartSubtotal >= 999 ? 'FREE' : '₹80'}
                </span>
              </label>

              <label className={`delivery-card ${deliveryMethod === 'Zero-Waste Cycle Courier' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="Zero-Waste Cycle Courier"
                  checked={deliveryMethod === 'Zero-Waste Cycle Courier'}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                />
                <div>
                  <strong>Metro Zero-Emission EV Courier</strong>
                  <p className="small muted">Delivered via electric two-wheelers in major urban zones</p>
                </div>
                <span className="delivery-price">
                  {cartSubtotal >= 699 ? 'FREE' : '₹60'}
                </span>
              </label>
            </div>
          </section>

          {/* Step 4: Payment Selection */}
          <section className="card checkout-step">
            <div className="step-title-row">
              <span className="step-num">4</span>
              <h2>Payment Method</h2>
            </div>
            <div className="payment-options-grid">
              <label className={`payment-card ${paymentMethod === 'COD' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>
                  <strong>Cash on Delivery (Pay on Delivery)</strong>
                  <p className="small muted">Pay with cash, UPI or card upon package arrival at your door</p>
                </div>
                <span className="pill-tag">Recommended</span>
              </label>

              <label className={`payment-card ${paymentMethod === 'UPI' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="UPI"
                  checked={paymentMethod === 'UPI'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>
                  <strong>Instant UPI (GPay, PhonePe, Paytm, BHIM)</strong>
                  <p className="small muted">Scan QR or enter UPI VPA on next screen</p>
                </div>
              </label>

              <label className={`payment-card ${paymentMethod === 'CARD' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CARD"
                  checked={paymentMethod === 'CARD'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>
                  <strong>Credit / Debit Card</strong>
                  <p className="small muted">Visa, MasterCard, RuPay with 256-bit encryption</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right Order Summary Sidebar */}
        <aside className="checkout-sidebar">
          <div className="card summary-card">
            <h3>Order Summary ({cart.length} items)</h3>
            <div className="summary-items-list">
              {cart.map((item) => (
                <div key={item.id} className="summary-item-row">
                  <div>
                    <strong>{item.item || item.name}</strong>
                    <div className="summary-item-meta">
                      <span>{item.size}</span>
                      {item.cap && <span> · {item.cap} cap</span>}
                      {item.engraving && <span> · “{item.engraving}”</span>}
                      <span> × {item.qty}</span>
                    </div>
                  </div>
                  <span className="summary-item-total">{formatINR(item.total)}</span>
                </div>
              ))}
            </div>

            {/* Coupon Entry */}
            <div className="coupon-box">
              <div className="coupon-input-row">
                <input
                  type="text"
                  placeholder="Promo Code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                <button type="button" className="btn btn-outline" onClick={handleApplyCoupon}>
                  Apply
                </button>
              </div>
              {couponError && <p className="error small">{couponError}</p>}
              {couponSuccess && <p className="green small">{couponSuccess}</p>}
            </div>

            {/* Price Breakdown */}
            <div className="summary-price-breakdown">
              <div className="breakdown-row">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              <div className="breakdown-row">
                <span>Delivery Charge</span>
                <span>{deliveryFee === 0 ? <strong className="green">FREE</strong> : formatINR(deliveryFee)}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="breakdown-row discount">
                  <span>Eco Discount</span>
                  <span className="green">- {formatINR(appliedDiscount)}</span>
                </div>
              )}
              <div className="breakdown-row grand-total">
                <span>Total Amount (INR)</span>
                <strong>{formatINR(estimatedTotal)}</strong>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-dark place-order-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Verifying & Placing Order…' : `Place Order · ${formatINR(estimatedTotal)}`}
            </button>

            <p className="privacy-reassurance muted small center">
              ✓ Server-verified prices. Guaranteed MongoDB persistent write before order confirmation.
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}

