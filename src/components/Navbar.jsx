import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { CartIcon, LeafLogo, MenuIcon, ArrowIcon } from './Icons.jsx'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { cartCount } = useOrders()
  const close = () => setOpen(false)

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span>🌿 Free Climate-Neutral Delivery in India over ₹499</span>
          <span className="dot-sep">•</span>
          <span>Zero Single-Use Plastic Guarantee</span>
          <span className="dot-sep">•</span>
          <span>Use code <strong>GREENSIP10</strong> for 10% off</span>
        </div>
      </div>

      <header className="site-header">
        <div className="navbar navbar-wide-container">
          <Link to="/" className="logo" onClick={close}>
            <LeafLogo size={36} color="#354B32" />
            <span>GreenSip</span>
          </Link>

          <button
            className="menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <MenuIcon />
          </button>

          <nav className={`nav-pill ${open ? 'open' : ''}`}>
            <NavLink to="/" end onClick={close}>Home</NavLink>
            <NavLink to="/shop" onClick={close}>Shop All</NavLink>

            {/* Collections Dropdown Menu replacing separate bottle items */}
            <div className="dropdown">
              <span className="dd-label" tabIndex={0}>
                Collections ▾
              </span>
              <div className="dd-menu">
                <NavLink to="/paper" onClick={close}>📄 Paper Bottles</NavLink>
                <NavLink to="/glass" onClick={close}>✨ Glass Bottles</NavLink>
                <NavLink to="/shop" onClick={close}>🌿 Other Bottles</NavLink>
                <NavLink to="/edible" onClick={close}>🍪 Edible Essentials</NavLink>
              </div>
            </div>

            <NavLink to="/about" onClick={close}>Our Story</NavLink>

            {/* AI Studio & Hub Dropdown */}
            <div className="dropdown">
              <span className="dd-label highlight-label" tabIndex={0}>
                AI Studio ▾
              </span>
              <div className="dd-menu">
                <NavLink to="/greenscan" onClick={close}>📷 GreenScan AI</NavLink>
                <NavLink to="/bottle-studio" onClick={close}>✨ 3D Bottle Studio</NavLink>
                <NavLink to="/ai-business-advisor" onClick={close}>💼 Business Advisor</NavLink>
                <NavLink to="/ai-hub" onClick={close}>🌿 GreenSip AI Hub</NavLink>
                <NavLink to="/greenbot" onClick={close}>🤖 GreenBot AI</NavLink>
                <NavLink to="/eco-advisor" onClick={close}>🌍 Eco Calculator</NavLink>
              </div>
            </div>

            <NavLink to="/search" onClick={close}>Search</NavLink>
            <NavLink to="/orders" onClick={close}>Account</NavLink>

            <NavLink to="/cart" onClick={close} className="cart-link" aria-label={`Shopping bag with ${cartCount} items`}>
              <CartIcon size={18} />
              <span>Bag</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </NavLink>
          </nav>

          <Link to="/bottle-studio" className="btn btn-dark get-started" onClick={close}>
            <span>Design Bottle</span>
            <ArrowIcon size={16} />
          </Link>
        </div>
      </header>
    </>
  )
}
