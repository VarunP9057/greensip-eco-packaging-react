import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
import SelectField from '../components/SelectField.jsx'
import RadioGroup from '../components/RadioGroup.jsx'
import BottleViewer from '../components/BottleViewer.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import UseGuide from '../components/UseGuide.jsx'
import { priceOrder } from '../data/orderPrice.js'
import { CUSTOM, formatINR, fromPrice, priceFor } from '../data/pricing.js'
import { CartIcon, CoffeeIcon, DropIcon, FeatherIcon, GlobeIcon, JuiceIcon, LeafLogo, RecycleIcon, TreeIcon, UploadIcon } from '../components/Icons.jsx'
import { CAPS, COLORS, PAPER_SIZES, USAGE } from '../data/products.js'
import { byId } from '../data/catalog.js'
import { photoFor } from '../data/photos.js'
import heroFile from '../assets/paper_hero.jpg'
const heroImg = photoFor('hero-paper') || heroFile
import coffeeImg from '../assets/paper_coffee.jpg'
import officeImg from '../assets/paper_office.jpg'
import travelImg from '../assets/paper_travel.jpg'
import gymImg from '../assets/paper_gym.jpg'

const empty = { cap: 'green', color: 'kraft', size: '250 ml', usage: 'coffee', logo: '', qty: 1, customer: '', email: '' }
const usageOptions = USAGE.map((u) => ({
  value: u.value, label: u.label,
  icon: u.value === 'water' ? <DropIcon /> : u.value === 'juice' ? <JuiceIcon /> : <CoffeeIcon />,
}))
const Step = ({ n, title, children }) => (
  <div className="step"><span className="step-n">{n}</span><div className="step-body"><h3>{title}</h3>{children}</div></div>
)

export default function PaperBottle() {
  const { orders, addOrder, updateOrder } = useOrders()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const editing = orders.find((o) => String(o.id) === editId)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})

  useEffect(() => { if (editing) setForm({ ...empty, ...editing }) }, [editing])
  // arriving from Search with a suggested size / usage
  useEffect(() => {
    if (editId) return
    const size = params.get('size'), usage = params.get('usage')
    if (size || usage) setForm((f) => ({ ...f, ...(size && { size }), ...(usage && { usage }) }))
  }, [editId, params])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const setUsage = (u) => setForm((f) => ({ ...f, usage: u, size: USAGE.find((x) => x.value === u).size }))
  const recommended = USAGE.find((u) => u.value === form.usage)
  const price = priceOrder({ item: 'Custom Paper Bottle', size: form.size, logo: form.logo, qty: form.qty })

  const onLogo = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 400 * 1024) { setErrors((er) => ({ ...er, logo: 'Please choose an image under 400 KB' })); return }
    const reader = new FileReader()
    reader.onload = () => { set('logo', reader.result); setErrors((er) => ({ ...er, logo: '' })) }
    reader.readAsDataURL(file)
  }
  const validate = () => {
    const er = {}
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) er.email = 'Enter a valid email'
    if (Number(form.qty) < 1) er.qty = 'Quantity must be at least 1'
    setErrors(er)
    return Object.keys(er).length === 0
  }
  const onSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const order = { product: 'paper', item: 'Custom Paper Bottle', ...form, qty: Number(form.qty) }
    if (editing) { await updateOrder(editing.id, order); navigate('/cart') }
    else { await addOrder(order); setForm(empty) }
  }
  const addPair = (id, size) => { const p = byId(id); addOrder({ product: p.material, item: p.name, size, qty: 1, customer: '', email: '' }) }

  return (
    <>
      <section className="container paper-hero">
        <div className="paper-hero-centered">
          <Link to="/" className="paper-back-btn">← Back to Home</Link>
          <h1 className="paper-title">Paper Bottle</h1>
          <p className="paper-sub script">Lightweight. Eco-friendly. Innovative.</p>
          <p className="paper-desc">A sustainable paper bottle designed for your everyday drinks: water, juice or coffee.</p>
          <div className="paper-meta">
            <span className="life-pill life-1day">1-day use</span>
            <span className="paper-price-text">Paper bottles from <b>{formatINR(fromPrice('paper-bottle'))}</b> each</span>
          </div>
          <div className="paper-actions">
            <a href="#customize" className="btn btn-dark paper-cta-btn">Design Yours →</a>
          </div>
        </div>
      </section>

      <section id="customize" className="container studio">
        <div className="studio-head">
          <span className="pill-tag"><LeafLogo size={16} />Design Studio</span>
          <h2>{editing ? 'Edit your order' : 'Design your own bottle'}</h2>
          <p className="muted">Turn it, colour it and add your logo. The bottle updates as you choose.</p>
        </div>
        <form className="studio-grid" onSubmit={onSubmit} noValidate>
          <div className="card studio-stage">
            <BottleViewer cap={form.cap} color={form.color} size={form.size} logo={form.logo} />
            <div className="spec row center">
              <span className="tag">{form.size}</span>
              <span className="tag">{CAPS.find((c) => c.value === form.cap).label}</span>
              <span className="tag">{COLORS.find((c) => c.value === form.color).label}</span>
              <span className="tag">{recommended.label}</span>
            </div>
          </div>

          <div className="card studio-form">
            <Step n="1" title="Choose your cap"><RadioGroup hideLegend legend="Cap" name="cap" variant="swatch" value={form.cap} onChange={(v) => set('cap', v)} options={CAPS} /></Step>
            <Step n="2" title="Pick a colour"><RadioGroup hideLegend legend="Colour" name="color" variant="swatch round" value={form.color} onChange={(v) => set('color', v)} options={COLORS} /></Step>
            <Step n="3" title="What will you drink?">
              <RadioGroup hideLegend legend="Usage" name="usage" variant="tiles" value={form.usage} onChange={setUsage} options={usageOptions} />
              <SelectField label="Size" id="size" value={form.size} onChange={(v) => set('size', v)} options={PAPER_SIZES} />
              <p className="hint">Best size for {recommended.label.toLowerCase()}: <b>{recommended.size}</b></p>
            </Step>
            <Step n="4" title="Add your logo">
              <label className="dropzone" htmlFor="logo">
                {form.logo ? <img src={form.logo} alt="Your logo" /> : <><UploadIcon size={30} /><span>Upload logo (PNG, JPG)</span></>}
              </label>
              <input id="logo" type="file" accept="image/png,image/jpeg" onChange={onLogo} className="sr" />
              {errors.logo && <span className="error">{errors.logo}</span>}
              {form.logo && <button type="button" className="chip" onClick={() => set('logo', '')}>Remove logo</button>}
            </Step>
            <Step n="5" title="Your details">
              <div className="two-col">
                <InputField label="Name" id="customer" value={form.customer} onChange={(e) => set('customer', e.target.value)} placeholder="Optional" />
                <InputField label="Quantity" id="qty" type="number" min="1" value={form.qty} onChange={(e) => set('qty', e.target.value)} error={errors.qty} />
              </div>
              <InputField label="Email" id="email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} placeholder="Optional" />
            </Step>
            <dl className="price-box" aria-label="Price">
              <div><dt>Paper bottle · {form.size}</dt><dd>{formatINR(priceFor('paper-bottle', form.size))}</dd></div>
              {form.logo && <div><dt>Your logo</dt><dd>+{formatINR(CUSTOM['paper-bottle'].logo)}</dd></div>}
              <div className="sum"><dt>{formatINR(price.unitPrice)} × {Math.max(1, Math.floor(Number(form.qty)) || 1)}</dt><dd>{formatINR(price.total)}</dd></div>
            </dl>
            <div className="row">
              <button type="submit" className="btn btn-accent big-btn"><CartIcon size={20} />{editing ? 'Update Order' : 'Add to Cart'}</button>
              {editing && <Button to="/cart" variant="outline" icon={false}>Cancel</Button>}
            </div>
          </div>
        </form>
      </section>

      <section className="container info-strip">
        <div className="info-col">
          <h3><LeafLogo size={34} />Perfect for Coffee Lovers</h3>
          <div className="coffee"><img src={coffeeImg} alt="Paper bottle with a cup of coffee" /><p>Keep your coffee fresh while being kind to the planet.</p></div>
        </div>
        <div className="info-col">
          <h3><GlobeIcon size={30} />Why Switch to Paper?</h3>
          <ul className="icon-list four">
            <li><span className="circle"><LeafLogo size={28} color="#354B32" /></span>100%<br />Eco-Friendly</li>
            <li><span className="circle"><RecycleIcon size={28} /></span>Reduces<br />Plastic Waste</li>
            <li><span className="circle"><FeatherIcon size={28} /></span>Lightweight<br />& Durable</li>
            <li><span className="circle"><TreeIcon size={28} /></span>A Greener<br />Planet</li>
          </ul>
        </div>
        <div className="info-col">
          <h3>Where You Can Use It?</h3>
          <div className="use-grid">
            <figure><img src={officeImg} alt="Office" /><figcaption>Office</figcaption></figure>
            <figure><img src={travelImg} alt="Travel" /><figcaption>Travel</figcaption></figure>
            <figure><img src={gymImg} alt="Gym" /><figcaption>Gym</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="container">
        <SectionTitle title="How long will you use it?" subtitle="Pick a 1-day paper bottle or a bottle that lasts a year" />
        <UseGuide active="1day" />
      </section>

      <section className="container">
        <SectionTitle title="Pair it with" subtitle="More paper essentials for your drinks" />
        <div className="product-grid three">
          {['paper-cup', 'paper-straw'].map((id) => { const p = byId(id); return <ProductCard key={id} img={p.img} art={p.art} name={p.name} size={p.size} sizes={p.sizes} prices={p.prices} unit={p.unit} life={p.life} onAdd={(sz) => addPair(id, sz)} /> })}
        </div>
      </section>
      <CtaBanner script="Small Change… Big Impact!" text="Together for a Greener Tomorrow" buttonLabel="View Cart" to="/cart" />
    </>
  )
}
