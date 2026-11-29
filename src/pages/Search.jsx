import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import { CATALOG, MATERIAL, byId, searchCatalog } from '../data/catalog.js'
import { LIFE, formatINR, priceFor } from '../data/pricing.js'
import UseGuide from '../components/UseGuide.jsx'
import SearchBox from '../components/SearchBox.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductArt from '../components/ProductArt.jsx'
import RadioGroup from '../components/RadioGroup.jsx'
import { CartIcon, LeafLogo, ArrowIcon } from '../components/Icons.jsx'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'paper', label: 'Paper' },
  { value: 'glass', label: 'Glass' },
  { value: 'edible', label: 'Edible' },
]

const mood = {
  paper: 'Lightweight unbleached kraft and brandable with custom logos',
  glass: 'Pure borosilicate glass, reusable for 1+ years and taste-pure',
  edible: 'Zero waste baked grains, drink your beverage then eat the cup',
}

export default function Search() {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const { addToCart } = useOrders()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const res = useMemo(() => (q ? searchCatalog(q) : null), [q])
  const use = LIFE[params.get('use')] ? params.get('use') : null

  const add = (item, size, usage) =>
    addToCart({
      productId: item.id,
      item: item.name,
      name: item.name,
      material: item.material,
      size,
      usage: item.id === 'paper-bottle' ? usage : undefined,
      qty: 1,
    })

  const visual = (item) =>
    item.art ? <ProductArt name={item.art} label={item.name} /> : <img src={item.img} alt={item.name} />

  const ok = (i) => (filter === 'all' || i.material === filter) && (!use || i.life === use)
  const list = res ? res.results.filter(ok) : []
  const useList = !res && use ? CATALOG.filter(ok) : []

  const card = (i, usage) => (
    <div key={i.id} className="search-card-wrapper">
      <ProductCard
        img={i.img}
        art={i.art}
        framed={i.framed}
        name={i.name}
        size={i.size}
        sizes={i.sizes}
        prices={i.prices}
        unit={i.unit}
        life={i.life}
        note={MATERIAL[i.material]}
        onAdd={(sz) => add(i, sz, usage)}
      />
      <Link to={`/product/${i.id}`} className="view-details-link small">
        Full Details <ArrowIcon size={12} />
      </Link>
    </div>
  )

  return (
    <div className="container search-page">
      <header className="page-header">
        <span className="pill-tag"><LeafLogo size={16} />Intelligent Drinkware Finder</span>
        <h1>Find Your Perfect Eco-Match</h1>
        <p className="lead">
          Search for a drink (coffee, water, smoothie), an everyday use case (gym, desk, cafe), or a size. We compare options across Paper, Glass, and Edible.
        </p>
      </header>

      <SearchBox initial={q} showChips={!q} />
      <UseGuide active={use} />

      {!res && use && (
        <section className="search-results-block">
          <h2 className="results-title">Products for {LIFE[use]}</h2>
          <RadioGroup legend="Filter by material" name="filter" value={filter} onChange={setFilter} options={FILTERS} />
          <div className="product-grid" style={{ marginTop: 24 }}>{useList.map((i) => card(i))}</div>
        </section>
      )}

      {res && (
        <section className="search-results-block">
          <h2 className="results-title">Results for “{q}”</h2>
          {res.pick ? (
            <div className="pick card">
              <div className="pick-art">{visual(res.pick.item)}</div>
              <div className="pick-body">
                <span className="tag accent">Top Match · {MATERIAL[res.pick.item.material]}</span>
                <h3>{res.pick.item.name} · {res.pick.size}</h3>
                <p className="price big">
                  {formatINR(priceFor(res.pick.item.id, res.pick.size))}
                  {res.pick.item.unit !== 'each' && <small> {res.pick.item.unit}</small>}{' '}
                  <span className={`life-pill life-${res.pick.item.life}`}>{LIFE[res.pick.item.life]}</span>
                </p>
                <p>{res.pick.reason}</p>
                {res.hasNumber && <p className="hint">Closest size in catalogue to your query: <b>{res.pick.size}</b></p>}
                <div className="row">
                  <button className="btn btn-dark" onClick={() => add(res.pick.item, res.pick.size, res.pick.usage)}>
                    <CartIcon size={18} /> Add to Cart
                  </button>
                  <Link to={`/product/${res.pick.item.id}`} className="btn btn-outline">
                    View Details
                  </Link>
                  {res.pick.item.id === 'paper-bottle' && (
                    <Link to={`/bottle-studio?size=${encodeURIComponent(res.pick.size)}`} className="btn btn-outline">
                      Customize in 3D Studio
                    </Link>
                  )}
                </div>
                {res.pick.item.pairs && res.pick.item.pairs.length > 0 && (
                  <div className="pairs" style={{ marginTop: 16 }}>
                    <b>Goes well with:</b>
                    {res.pick.item.pairs.map((id) => {
                      const p = byId(id)
                      return (
                        <button key={id} className="chip" onClick={() => add(p, p.size)}>
                          + {p.name} · {formatINR(priceFor(p.id, p.size))}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card">
              <p>We could not find an exact match for “{q}”. Try a beverage (coffee, juice, water), a product type (bottle, straw, spoon), or capacity (500 ml).</p>
            </div>
          )}

          {/* Three-Material Direct Comparison */}
          <h3 className="compare-title">Paper vs Glass vs Edible for “{q}”</h3>
          <div className="compare">
            {Object.keys(MATERIAL).map((m) => {
              const e = res.byMaterial[m]
              const best = res.pick && res.pick.item.material === m
              return (
                <article key={m} className={`card compare-card ${best ? 'best' : ''}`}>
                  <span className={`tag ${best ? 'accent' : ''}`}>{best ? 'Best for you' : MATERIAL[m]}</span>
                  <div className="compare-art">{visual(e.item)}</div>
                  <h4>{e.item.name}</h4>
                  <p className="muted small">
                    {e.matched ? e.reason : `Nothing exact in ${MATERIAL[m].toLowerCase()}. ${mood[m]}.`}
                  </p>
                  <p className="small">
                    <strong>{e.size}</strong> · {formatINR(priceFor(e.item.id, e.size))}
                  </p>
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn btn-outline small-btn" onClick={() => add(e.item, e.size, e.usage)}>
                      + Add
                    </button>
                    <Link to={`/product/${e.item.id}`} className="btn btn-ghost small-btn">
                      Details
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>

          {res.results.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <h3 className="compare-title">All Matching Products ({list.length})</h3>
              <RadioGroup legend="Filter by material" name="filter" value={filter} onChange={setFilter} options={FILTERS} />
              <div className="product-grid" style={{ marginTop: 20 }}>
                {list.map((i) => card(i, i.id === 'paper-bottle' ? res.pick?.usage : undefined))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
