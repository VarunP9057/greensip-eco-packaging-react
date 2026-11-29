import { useState } from 'react'
import ProductArt from './ProductArt.jsx'
import { ArrowIcon } from './Icons.jsx'
import { LIFE, formatINR } from '../data/pricing.js'

// Reusable product card. Give it a photo (img) or a drawing (art). Pass sizes to show a dropdown.
// framed = a full picture with its own background: it is shown whole in a rounded frame, never cropped.
// prices = { size: rupees } shows the price for the chosen size. life = '1day' | '1year'. onCustomize adds a second button.
export default function ProductCard({ img, art, framed, name, size, sizes, note, tag, buttonLabel = 'Add', onAdd, prices, unit = 'each', life, onCustomize }) {
  const [sel, setSel] = useState(size || (sizes && sizes[0]) || '')
  const id = `sz-${name.replace(/\W+/g, '')}`
  const price = prices ? (prices[sel] ?? Object.values(prices)[0]) : null
  return (
    <article className={`product-card ${tag ? 'has-tag' : ''}`}>
      {tag && <span className="card-tag">{tag}</span>}
      {art ? <ProductArt name={art} label={name} /> : <img className={framed ? 'framed' : undefined} src={img} alt={name} />}
      <h3>{name}</h3>
      {life && <span className={`life-pill life-${life}`}>{LIFE[life]}</span>}
      {sizes && sizes.length > 1 ? (
        <>
          <label htmlFor={id} className="sr">Size</label>
          <select id={id} className="mini-select" value={sel} onChange={(e) => setSel(e.target.value)}>{sizes.map((z) => <option key={z}>{z}</option>)}</select>
        </>
      ) : <p className="muted">{size}{note ? ` · ${note}` : ''}</p>}
      {price != null && <p className="price">{formatINR(price)}{unit !== 'each' && <small> {unit}</small>}</p>}
      <div className="card-actions">
        <button className="btn btn-dark" onClick={() => onAdd(sel)}>{buttonLabel}<ArrowIcon size={18} /></button>
        {onCustomize && <button className="btn btn-outline" onClick={() => onCustomize(sel)}>Customize</button>}
      </div>
    </article>
  )
}
