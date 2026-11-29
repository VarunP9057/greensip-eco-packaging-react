import { useState, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { byId, CATALOG, MATERIAL } from '../data/catalog.js'
import { CUSTOM, formatINR, priceFor } from '../data/pricing.js'
import { useOrders } from '../context/OrdersContext.jsx'
import ProductArt from '../components/ProductArt.jsx'
import CustomizeModal from '../components/CustomizeModal.jsx'
import { CartIcon, LeafLogo, ShieldIcon, RecycleIcon, ArrowIcon, CheckIcon } from '../components/Icons.jsx'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useOrders()
  const product = useMemo(() => byId(id), [id])

  const [selectedSize, setSelectedSize] = useState(product?.size || product?.sizes?.[0] || '')
  const [quantity, setQuantity] = useState(1)
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('specs')

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Product Not Found</h2>
        <p className="muted">The product you are looking for does not exist in our catalogue.</p>
        <Link to="/shop" className="btn btn-dark" style={{ marginTop: 20 }}>
          Back to Shop
        </Link>
      </div>
    )
  }

  const currentPrice = priceFor(product.id, selectedSize)
  const cfg = CUSTOM[product.id]

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      item: product.name,
      name: product.name,
      material: product.material,
      size: selectedSize,
      qty: quantity,
      unitPrice: currentPrice,
    })
  }

  const handleBuyNow = () => {
    handleAddToCart()
    navigate('/checkout')
  }

  const relatedPairs = (product.pairs || [])
    .map((pairId) => byId(pairId))
    .filter(Boolean)

  return (
    <div className="container product-detail-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/">Home</Link>
        <span className="bc-sep">/</span>
        <Link to="/shop">Shop</Link>
        <span className="bc-sep">/</span>
        <Link to={`/shop?material=${product.material}`}>{MATERIAL[product.material]}</Link>
        <span className="bc-sep">/</span>
        <span className="bc-current">{product.name}</span>
      </nav>

      <div className="pdp-grid">
        {/* Left: Product Visual */}
        <div className="pdp-media-pane">
          <div className="pdp-stage card">
            {product.art ? (
              <ProductArt name={product.art} label={product.name} />
            ) : (
              <img
                src={product.img}
                alt={product.name}
                className={`pdp-main-img ${product.framed ? 'framed' : ''}`}
              />
            )}
            <div className="pdp-badges">
              <span className="pill-tag"><LeafLogo size={14} /> {MATERIAL[product.material]}</span>
              <span className={`life-pill life-${product.life}`}>
                {product.life === '1year' ? '1-Year Reusable' : '1-Day Circular'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Product Buy Info */}
        <div className="pdp-info-pane">
          <span className="pdp-tag-sub">{product.material.toUpperCase()} SUSTAINABLE ESSENTIALS</span>
          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-price-row">
            <span className="pdp-price">{formatINR(currentPrice)}</span>
            {product.unit !== 'each' && <span className="pdp-unit">({product.unit})</span>}
            <span className="stock-tag">✓ In Stock & Climate-Neutral Shipping</span>
          </div>

          <p className="pdp-blurb">{product.blurb}</p>

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 1 && (
            <div className="pdp-option-group">
              <label className="pdp-label">Select Capacity / Size:</label>
              <div className="pdp-size-pills">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`pdp-size-btn ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    <span>{sz}</span>
                    <small>{formatINR(priceFor(product.id, sz))}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Adjuster */}
          <div className="pdp-option-group">
            <label className="pdp-label">Quantity:</label>
            <div className="qty-control-row">
              <div className="qty-pill">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="pdp-subtotal-calc">
                Total: <strong>{formatINR(currentPrice * quantity)}</strong>
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pdp-cta-actions">
            <button className="btn btn-dark big-btn" onClick={handleAddToCart}>
              <CartIcon size={20} /> Add to Cart
            </button>
            <button className="btn btn-outline big-btn" onClick={handleBuyNow}>
              Buy Now →
            </button>
          </div>

          {/* Customization Teaser if product supports it */}
          {product.custom && (
            <div className="card pdp-custom-card">
              <div className="custom-card-text">
                <strong>Want personal engraving or your company logo?</strong>
                <p className="small muted">
                  Add personalized lettering or upload custom vector artwork directly onto this {product.name.toLowerCase()}.
                </p>
              </div>
              <button className="btn btn-outline" onClick={() => setCustomModalOpen(true)}>
                Customize Product ✦
              </button>
            </div>
          )}

          {/* Sustainability Assurance Badges */}
          <div className="pdp-trust-grid">
            <div className="trust-item">
              <RecycleIcon size={20} />
              <span>100% Plastic-Free Packaging</span>
            </div>
            <div className="trust-item">
              <ShieldIcon size={20} />
              <span>Food-Grade & Non-Toxic Tested</span>
            </div>
            <div className="trust-item">
              <LeafLogo size={20} />
              <span>Zero Microplastic Leaching</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specifications, Eco-Lifecycle, Customer Care */}
      <div className="pdp-tabs-container card">
        <div className="pdp-tabs-header">
          <button
            className={`pdp-tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
            onClick={() => setActiveTab('specs')}
          >
            Material Specifications
          </button>
          <button
            className={`pdp-tab-btn ${activeTab === 'eco' ? 'active' : ''}`}
            onClick={() => setActiveTab('eco')}
          >
            Environmental Impact
          </button>
          <button
            className={`pdp-tab-btn ${activeTab === 'care' ? 'active' : ''}`}
            onClick={() => setActiveTab('care')}
          >
            Care & End-of-Life
          </button>
        </div>

        <div className="pdp-tab-content">
          {activeTab === 'specs' && (
            <div className="specs-tab">
              <div className="specs-table">
                <div className="spec-row">
                  <span className="spec-label">Primary Material</span>
                  <span className="spec-val">
                    {product.material === 'paper' && 'Unbleached virgin Scandinavian kraft cellulose'}
                    {product.material === 'glass' && 'High-durability borosilicate glass (thermal-shock resistant)'}
                    {product.material === 'edible' && 'Crisp baked grain flour blend (millet, oats, wheat)'}
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Internal Coating</span>
                  <span className="spec-val">
                    {product.material === 'paper' ? 'Natural plant-wax moisture barrier (zero PE poly-film)' : 'None (100% inert non-reactive glass)'}
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Temperature Tolerance</span>
                  <span className="spec-val">
                    {product.material === 'glass' ? '-20°C to +150°C' : product.material === 'paper' ? '5°C to 80°C' : 'Cold drinks, gelato, hot espresso'}
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Intended Lifespan</span>
                  <span className="spec-val">
                    {product.life === '1year' ? '1 year+ with regular washing and everyday care' : '1-day use, 100% biodegradable or edible'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'eco' && (
            <div className="eco-tab">
              <h4>Circular Economy Footprint</h4>
              <p>
                Each GreenSip {product.name.toLowerCase()} replaces an estimated 40 to 180 single-use plastic containers over its lifespan.
                Shipped in FSC-certified unbleached corrugated mailers with compostable paper tape.
              </p>
              <div className="eco-stats-row">
                <div className="eco-stat">
                  <strong>0 g</strong>
                  <span>Synthetic Plastic</span>
                </div>
                <div className="eco-stat">
                  <strong>-85%</strong>
                  <span>Manufacturing CO2 vs Virgin PET</span>
                </div>
                <div className="eco-stat">
                  <strong>90 Days</strong>
                  <span>Soil Biodegradation Window</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'care' && (
            <div className="care-tab">
              <h4>Cleaning and Storage Instructions</h4>
              <ul>
                <li>Wash glass drinkware with warm soapy water using a bottle brush, or place on top rack of dishwasher.</li>
                <li>Keep bamboo and cork lids dry after rinsing to maintain natural wood sheen.</li>
                <li>Store edible items in dry, airtight pantry containers until ready to enjoy.</li>
                <li>Compost paper bottles in your municipal or backyard organic compost bin.</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Pairs Well With Section */}
      {relatedPairs.length > 0 && (
        <section className="related-pairs-section">
          <h3>Pairs Well With</h3>
          <p className="muted small">Enhance your sustainable routine with complementary essentials</p>
          <div className="pairs-grid">
            {relatedPairs.map((pair) => (
              <div key={pair.id} className="pair-card card">
                <div className="pair-art">
                  {pair.art ? <ProductArt name={pair.art} label={pair.name} /> : <img src={pair.img} alt={pair.name} />}
                </div>
                <div>
                  <h4>{pair.name}</h4>
                  <p className="muted small">{pair.size} · {formatINR(priceFor(pair.id, pair.size))}</p>
                  <button
                    className="chip"
                    onClick={() => addToCart({ productId: pair.id, item: pair.name, name: pair.name, size: pair.size, qty: 1 })}
                  >
                    + Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal */}
      {customModalOpen && (
        <CustomizeModal
          product={product}
          size={selectedSize}
          onClose={() => setCustomModalOpen(false)}
          onAdd={(customOrder) => {
            addToCart({
              productId: product.id,
              item: product.name,
              name: product.name,
              material: product.material,
              ...customOrder,
            })
            setCustomModalOpen(false)
          }}
        />
      )}
    </div>
  )
}

