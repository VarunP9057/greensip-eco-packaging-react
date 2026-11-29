import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { byId } from '../data/catalog.js'
import { formatINR } from '../data/pricing.js'
import ProductArt from '../components/ProductArt.jsx'
import { LeafLogo, ShieldIcon, CartIcon, ArrowIcon, RecycleIcon } from '../components/Icons.jsx'

export default function Cart() {
  const navigate = useNavigate()
  const {
    cart,
    updateCartItem,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
  } = useOrders()

  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponError, setCouponError] = useState('')
  const [couponApplied, setCouponApplied] = useState('')

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    setCouponError('')
    const code = couponCode.trim().toUpperCase()
    if (!code) return

    if (code === 'GREENSIP10') {
      if (cartSubtotal < 200) {
        setCouponError('Minimum order amount for GREENSIP10 is ₹200')
        return
      }
      setCouponDiscount(Math.round(cartSubtotal * 0.1))
      setCouponApplied('GREENSIP10')
    } else if (code === 'ZEROPLASTIC') {
      if (cartSubtotal < 300) {
        setCouponError('Minimum order amount for ZEROPLASTIC is ₹300')
        return
      }
      setCouponDiscount(50)
      setCouponApplied('ZEROPLASTIC')
    } else {
      setCouponError('Invalid coupon code. Try GREENSIP10 or ZEROPLASTIC.')
    }
  }

  const deliveryFee = cartSubtotal >= 499 || cart.length === 0 ? 0 : 40
  const finalTotal = Math.max(0, cartSubtotal + deliveryFee - couponDiscount)

  // Estimated plastic bottles prevented: roughly 15 bottles per paper or glass item ordered
  const estimatedPlasticsDiverted = cartCount * 18

  return (
    <div className="container cart-page">
      <header className="cart-header">
        <span className="pill-tag"><CartIcon size={16} />Review Your Bag</span>
        <h1>Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})</h1>
      </header>

      {cart.length === 0 ? (
        <div className="card cart-empty-card">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Sustainable Bag is Empty</h2>
          <p className="muted">
            Explore our circular collection of unbleached paper bottles, reusable borosilicate glassware, and zero-waste edible cups.
          </p>
          <div className="row center" style={{ marginTop: 24 }}>
            <Link to="/shop" className="btn btn-dark">
              Shop All Products <ArrowIcon size={16} />
            </Link>
            <Link to="/bottle-studio" className="btn btn-outline">
              Design a Custom Bottle ✦
            </Link>
          </div>
        </div>
      ) : (
        <div className="cart-layout-grid">
          {/* Items List */}
          <div className="cart-items-pane">
            <div className="cart-banner-savings card">
              <span className="savings-icon">🌱</span>
              <div>
                <strong>Environmental Impact of this Order:</strong>
                <p className="small muted">
                  By switching to these circular products, this order will prevent approximately <strong>{estimatedPlasticsDiverted} single-use plastic bottles</strong> from entering landfills!
                </p>
              </div>
            </div>

            <ul className="cart-items-list">
              {cart.map((item) => {
                const catalogProduct = byId(item.productId)
                return (
                  <li key={item.id} className="card cart-item-card">
                    {/* Visual Art or Image */}
                    <div className="cart-item-visual">
                      {catalogProduct?.art ? (
                        <ProductArt name={catalogProduct.art} label={item.name} />
                      ) : catalogProduct?.img ? (
                        <img
                          src={catalogProduct.img}
                          alt={item.name}
                          className={catalogProduct.framed ? 'framed' : ''}
                        />
                      ) : item.logo ? (
                        <img src={item.logo} alt="Custom logo" style={{ objectFit: 'contain' }} />
                      ) : (
                        <div className="cart-art-placeholder">🌿</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="cart-item-info">
                      <div className="item-name-row">
                        <h3>{item.name || item.item}</h3>
                        <span className="pill-tag small">{item.material || 'paper'}</span>
                      </div>

                      <div className="item-customizations-meta small muted">
                        <span>Capacity: <strong>{item.size}</strong></span>
                        {item.cap && <span> · Cap: {item.cap}</span>}
                        {item.color && <span> · Color: {item.color}</span>}
                        {item.finish && <span> · Finish: {item.finish}</span>}
                        {item.engraving && <span> · Motto: “{item.engraving}”</span>}
                        {item.logo && <span> · Custom Logo Uploaded</span>}
                      </div>

                      <div className="cart-item-bottom-row">
                        {/* Quantity Stepper */}
                        <div className="qty-pill small">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.qty > 1) {
                                updateCartItem(item.id, { qty: item.qty - 1 })
                              } else {
                                removeFromCart(item.id)
                              }
                            }}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartItem(item.id, { qty: item.qty + 1 })}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        {/* Price Breakdown */}
                        <div className="cart-item-pricing">
                          <span className="small muted">
                            {formatINR(item.unitPrice)} each
                          </span>
                          <strong className="cart-line-total">
                            {formatINR(item.total)}
                          </strong>
                        </div>

                        <button
                          type="button"
                          className="cart-delete-btn"
                          onClick={() => removeFromCart(item.id)}
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="cart-actions-bar">
              <button className="btn btn-ghost" onClick={clearCart}>
                Empty Entire Bag
              </button>
              <Link to="/shop" className="btn btn-outline">
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Cart Summary Card */}
          <aside className="cart-summary-pane">
            <div className="card cart-summary-box">
              <h3>Order Summary</h3>

              {/* Coupon Form */}
              <form className="cart-coupon-form" onSubmit={handleApplyCoupon}>
                <div className="coupon-row">
                  <input
                    type="text"
                    placeholder="Enter Coupon (GREENSIP10)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button type="submit" className="btn btn-outline">
                    Apply
                  </button>
                </div>
                {couponError && <p className="error small">{couponError}</p>}
                {couponApplied && (
                  <p className="green small">✓ Promo code {couponApplied} applied!</p>
                )}
              </form>

              {/* Price Calculations */}
              <div className="cart-calc-table">
                <div className="calc-row">
                  <span>Bag Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                <div className="calc-row">
                  <span>Estimated Shipping</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <strong className="green">FREE</strong>
                    ) : (
                      formatINR(deliveryFee)
                    )}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <div className="small green" style={{ marginTop: -4, marginBottom: 8 }}>
                    Add {formatINR(499 - cartSubtotal)} more for Free Shipping!
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="calc-row discount">
                    <span>Coupon Discount</span>
                    <span className="green">- {formatINR(couponDiscount)}</span>
                  </div>
                )}
                <div className="calc-row grand-total">
                  <span>Total (INR)</span>
                  <strong>{formatINR(finalTotal)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-dark checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout →
              </button>

              <div className="cart-guarantees-list">
                <span>✓ 100% Plastic-Free Unbleached Packaging</span>
                <span>✓ Verified Carbon-Neutral Delivery</span>
                <span>✓ Secure Checkout & Cash on Delivery Available</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
