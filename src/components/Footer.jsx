import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LeafLogo, ShieldIcon, RecycleIcon, GlobeIcon, ArrowIcon } from './Icons.jsx'

export default function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (newsletterEmail && /^\S+@\S+\.\S+$/.test(newsletterEmail)) {
      setSubscribed(true)
      setNewsletterEmail('')
    }
  }

  return (
    <footer className="footer">
      <div className="container footer-top">
        {/* Brand Column */}
        <div className="footer-col brand-col">
          <Link to="/" className="footer-logo">
            <LeafLogo size={36} color="#F3EBDD" />
            <span>GreenSip</span>
          </Link>
          <p className="footer-tagline">
            Pioneering circular eco-commerce. Replacing single-use plastics with unbleached kraft paper, reusable borosilicate glass, and 100% zero-waste edible drinkware.
          </p>
          <div className="eco-badges-row">
            <span className="footer-pill"><RecycleIcon size={14} /> 100% Circular</span>
            <span className="footer-pill"><ShieldIcon size={14} /> Zero Microplastics</span>
            <span className="footer-pill"><GlobeIcon size={14} /> Plastic Neutral</span>
          </div>
        </div>

        {/* Column 1: Shop */}
        <div className="footer-col">
          <h4>Collections</h4>
          <nav className="footer-nav">
            <Link to="/shop">Shop All Products</Link>
            <Link to="/paper">Paper Essentials</Link>
            <Link to="/glass">Glass Essentials</Link>
            <Link to="/edible">Edible Essentials</Link>
            <Link to="/bottle-studio">AI Bottle Studio</Link>
            <Link to="/search">Drinkware Finder</Link>
          </nav>
        </div>

        {/* Column 2: AI Suite */}
        <div className="footer-col">
          <h4>GreenSip AI Suite</h4>
          <nav className="footer-nav">
            <Link to="/ai-hub">GreenSip AI Hub</Link>
            <Link to="/bottle-studio">AI Bottle Studio</Link>
            <Link to="/ai-business-advisor">Green Business Advisor</Link>
            <Link to="/greenbot">GreenBot Shopping AI</Link>
            <Link to="/eco-advisor">Sustainability Calculator</Link>
          </nav>
        </div>

        {/* Column 3: Orders & Support */}
        <div className="footer-col">
          <h4>Orders & Help</h4>
          <nav className="footer-nav">
            <Link to="/orders">Track My Order</Link>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/checkout">Secure Checkout</Link>
            <Link to="/faq">Frequently Asked Questions</Link>
            <Link to="/contact">Commercial & B2B Inquiries</Link>
            <Link to="/privacy-terms">Privacy & Terms</Link>
          </nav>
        </div>

        {/* Column 4: Newsletter */}
        <div className="footer-col newsletter-col">
          <h4>Join the Movement</h4>
          <p className="muted small">Subscribe for sustainable living guides, new circular launches, and 10% off your first order.</p>
          {subscribed ? (
            <div className="sub-success">
              <span>🌿 Thank you! Check your inbox for your 10% welcome code.</span>
            </div>
          ) : (
            <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <button type="submit" className="newsletter-btn" aria-label="Subscribe">
                <ArrowIcon size={18} />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <p className="copy">© 2026 GreenSip Technologies Pvt. Ltd. All rights reserved.</p>
        <div className="footer-legal-links">
          <Link to="/privacy-terms">Privacy Policy</Link>
          <span className="dot">•</span>
          <Link to="/privacy-terms">Terms of Service</Link>
          <span className="dot">•</span>
          <Link to="/about">Our Sustainability Mission</Link>
        </div>
      </div>
    </footer>
  )
}
