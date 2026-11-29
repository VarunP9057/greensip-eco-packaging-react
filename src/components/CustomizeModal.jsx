import { useEffect, useState } from 'react'
import SelectField from './SelectField.jsx'
import InputField from './InputField.jsx'
import { UploadIcon } from './Icons.jsx'
import { CUSTOM, formatINR, priceFor } from '../data/pricing.js'

// Where the logo sits on each product in the preview (percent of the picture)
const SPOT = {
  'glass-wine': { left: 50, top: 72.5, width: 44 },
  'glass-perfume': { left: 50, top: 64, width: 22 },
  'glass-classic': { left: 50, top: 62, width: 56 },
  'glass-travel': { left: 46, top: 62, width: 42 },
  'glass-cup': { left: 46, top: 62, width: 38 },
}

// Shrinks the logo so the cart stays light in Local Storage and in the database
const shrink = (file, max = 360) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    resolve(c.toDataURL('image/png'))
  }
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')) }
  img.src = url
})

// Customiser: size, product options, logo upload (with preview), text on the bottle, quantity and a live price in rupees
export default function CustomizeModal({ product, size, onClose, onAdd }) {
  const cfg = CUSTOM[product.id] || { fields: [] }
  const [f, setF] = useState(() => ({
    size: size || product.size, qty: 1, logo: '', engraving: '',
    ...Object.fromEntries(cfg.fields.map((fl) => [fl.key, fl.choices[0][0]])),
  }))
  const [error, setError] = useState('')
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const onLogo = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!/^image\/(png|jpeg)$/.test(file.type)) return setError('Please choose a PNG or JPG image')
    if (file.size > 2 * 1024 * 1024) return setError('Please choose an image under 2 MB')
    try { set('logo', await shrink(file)); setError('') } catch { setError('Could not read that image') }
  }

  // price lines: base price for the size, then every extra the customer picked
  const text = f.engraving.trim()
  const lines = [[`${product.name} · ${f.size}`, priceFor(product.id, f.size)]]
  if (f.logo && cfg.logo) lines.push(['Your logo', cfg.logo])
  if (text && cfg.engraving) lines.push(['Text on the bottle', cfg.engraving])
  cfg.fields.forEach((fl) => { const hit = fl.choices.find(([v]) => v === f[fl.key]); if (hit && hit[1]) lines.push([`${fl.label}: ${hit[0]}`, hit[1]]) })
  const unit = lines.reduce((s, [, p]) => s + p, 0)
  const qty = Math.max(1, Math.floor(Number(f.qty)) || 1)

  const submit = (e) => {
    e.preventDefault()
    if (!(Number(f.qty) >= 1)) return setError('Quantity must be at least 1')
    const { size: sz, logo, engraving, ...rest } = f
    onAdd({ ...rest, size: sz, logo, engraving: text, qty })
  }

  const spot = SPOT[product.id]
  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-label={`Customize ${product.name}`}>
      <form className="modal card cust-modal" onSubmit={submit} noValidate>
        <h2>Customize {product.name}</h2>
        <div className="cust-preview">
          <div className="cust-stage">
            <img className={product.framed ? 'framed' : undefined} src={product.img} alt={product.name} />
            {f.logo && spot && <img className="cust-logo" src={f.logo} alt="Your logo" style={{ left: `${spot.left}%`, top: `${spot.top}%`, width: `${spot.width}%` }} />}
          </div>
          <p className="hint">The preview is approximate. Your logo is printed on the bottle.</p>
        </div>
        {product.sizes.length > 1 && (
          <SelectField label="Size" id="c-size" value={f.size} onChange={(v) => set('size', v)}
            options={product.sizes.map((z) => ({ value: z, label: `${z} · ${formatINR(priceFor(product.id, z))}` }))} />
        )}
        {cfg.fields.map((fl) => (
          <SelectField key={fl.key} label={fl.label} id={`c-${fl.key}`} value={f[fl.key]} onChange={(v) => set(fl.key, v)}
            options={fl.choices.map(([v, p]) => ({ value: v, label: p ? `${v} (+${formatINR(p)})` : v }))} />
        ))}
        {cfg.logo > 0 && (
          <div className="field">
            <label htmlFor="c-logo-file">Your logo (optional, +{formatINR(cfg.logo)} each)</label>
            <label className="dropzone" htmlFor="c-logo-file">
              {f.logo ? <img src={f.logo} alt="Your logo" /> : <><UploadIcon size={30} /><span>Upload logo (PNG, JPG)</span></>}
            </label>
            <input id="c-logo-file" type="file" accept="image/png,image/jpeg" onChange={onLogo} className="sr" />
            {f.logo && <button type="button" className="chip" onClick={() => set('logo', '')}>Remove logo</button>}
          </div>
        )}
        {cfg.engraving > 0 && (
          <InputField label={`Name or text on the bottle (optional, +${formatINR(cfg.engraving)} each)`} id="c-text" maxLength={20}
            value={f.engraving} onChange={(e) => set('engraving', e.target.value)} placeholder="Up to 20 letters" />
        )}
        <InputField label="Quantity" id="c-qty" type="number" min="1" value={f.qty} onChange={(e) => set('qty', e.target.value)} />
        <dl className="price-box" aria-label="Price">
          {lines.map(([l, p], i) => <div key={l}><dt>{l}</dt><dd>{i ? '+' : ''}{formatINR(p)}</dd></div>)}
          <div className="sum"><dt>{formatINR(unit)} × {qty}</dt><dd>{formatINR(unit * qty)}</dd></div>
        </dl>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button type="submit" className="btn btn-dark">Add to Cart · {formatINR(unit * qty)}</button>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
