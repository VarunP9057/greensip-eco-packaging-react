import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { CATALOG, MATERIAL } from '../data/catalog.js'
import { formatINR, fromPrice } from '../data/pricing.js'
import ProductCard from '../components/ProductCard.jsx'
import CustomizeModal from '../components/CustomizeModal.jsx'
import { LeafLogo, ArrowIcon } from '../components/Icons.jsx'

export default function Shop() {
  const { addToCart } = useOrders()
  const [searchParams, setSearchParams] = useSearchParams()
  const [customizing, setCustomizing] = useState(null)

  // Filters
  const currentMaterial = searchParams.get('material') || 'all'
  const currentLife = searchParams.get('life') || 'all'
  const [sortBy, setSortBy] = useState('featured')
  const [searchQuery, setSearchQuery] = useState('')

  const setFilter = (key, val) => {
    const next = new URLSearchParams(searchParams)
    if (val === 'all') next.delete(key)
    else next.set(key, val)
    setSearchParams(next)
  }

  const filtered = useMemo(() => {
    let list = CATALOG.filter((p) => {
      if (currentMaterial !== 'all' && p.material !== currentMaterial) return false
      if (currentLife !== 'all' && p.life !== currentLife) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchName = p.name.toLowerCase().includes(q)
        const matchTags = p.tags && p.tags.some((t) => t.toLowerCase().includes(q))
        const matchBlurb = p.blurb && p.blurb.toLowerCase().includes(q)
        if (!matchName && !matchTags && !matchBlurb) return false
      }
      return true
    })

    if (sortBy === 'price-low') {
      list = [...list].sort((a, b) => fromPrice(a.id) - fromPrice(b.id))
    } else if (sortBy === 'price-high') {
      list = [...list].sort((a, b) => fromPrice(b.id) - fromPrice(a.id))
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    }

    return list
  }, [currentMaterial, currentLife, searchQuery, sortBy])

  const handleQuickAdd = (p, chosenSize) => {
    addToCart({
      productId: p.id,
      item: p.name,
      name: p.name,
      material: p.material,
      size: chosenSize || p.size,
      qty: 1,
    })
  }

  return (
    <div className="container shop-page">
      <header className="shop-header">
        <span className="pill-tag"><LeafLogo size={16} />Our Complete Sustainable Catalogue</span>
        <h1>Explore All GreenSip Essentials</h1>
        <p className="lead">
          Every product is designed with circularity in mind. Zero single-use plastic, transparent materials, and authentic pricing.
        </p>
      </header>

      {/* Filter and Control Bar */}
      <div className="shop-controls card">
        <div className="filter-group">
          <span className="filter-label">Material:</span>
          <div className="filter-pills">
            {['all', 'paper', 'glass', 'edible'].map((m) => (
              <button
                key={m}
                className={`filter-pill ${currentMaterial === m ? 'active' : ''}`}
                onClick={() => setFilter('material', m)}
              >
                {m === 'all' ? 'All Materials' : MATERIAL[m]}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Lifespan:</span>
          <div className="filter-pills">
            {[
              { id: 'all', label: 'All Uses' },
              { id: '1day', label: '1-Day Circular' },
              { id: '1year', label: '1-Year Reusable' },
            ].map((l) => (
              <button
                key={l.id}
                className={`filter-pill ${currentLife === l.id ? 'active' : ''}`}
                onClick={() => setFilter('life', l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="search-sort-row">
          <input
            type="search"
            className="shop-search-input"
            placeholder="Search products, uses, or sizes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="shop-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Featured Picks</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="results-count-bar">
        <span>Showing <strong>{filtered.length}</strong> sustainable products</span>
        {(currentMaterial !== 'all' || currentLife !== 'all' || searchQuery) && (
          <button
            className="clear-filters-btn"
            onClick={() => {
              setSearchParams({})
              setSearchQuery('')
            }}
          >
            Reset Filters ✕
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No products match your chosen filters.</p>
          <button className="btn btn-outline" onClick={() => { setSearchParams({}); setSearchQuery('') }}>
            View All Products
          </button>
        </div>
      ) : (
        <div className="product-grid shop-grid">
          {filtered.map((p) => (
            <div key={p.id} className="shop-card-wrapper">
              <ProductCard
                img={p.img}
                art={p.art}
                framed={p.framed}
                name={p.name}
                size={p.size}
                sizes={p.sizes}
                prices={p.prices}
                unit={p.unit}
                life={p.life}
                tag={p.custom ? 'Customizable' : undefined}
                note={p.blurb}
                buttonLabel={p.customOnly ? 'Customize' : 'Add to Cart'}
                onAdd={(sz) => (p.customOnly ? setCustomizing({ product: p, size: sz }) : handleQuickAdd(p, sz))}
                onCustomize={p.custom && !p.customOnly ? (sz) => setCustomizing({ product: p, size: sz }) : undefined}
              />
              <Link to={`/product/${p.id}`} className="view-details-link">
                View Full Details <ArrowIcon size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Customization Modal */}
      {customizing && (
        <CustomizeModal
          product={customizing.product}
          size={customizing.size}
          onClose={() => setCustomizing(null)}
          onAdd={(opts) => {
            handleQuickAdd(customizing.product, opts.size)
            setCustomizing(null)
          }}
        />
      )}
    </div>
  )
}

