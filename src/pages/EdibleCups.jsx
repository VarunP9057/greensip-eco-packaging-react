import { useOrders } from '../context/OrdersContext.jsx'
import ImageHotspots from '../components/ImageHotspots.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import VideoSection from '../components/VideoSection.jsx'
import { EDIBLE } from '../data/products.js'
import { byId } from '../data/catalog.js'
import { formatINR, priceFor } from '../data/pricing.js'
import heroImg from '../assets/edible_banner_hero.jpg'
import rangeImg from '../assets/edible_banner_range.jpg'
import whyImg from '../assets/edible_banner_why.jpg'

const ACCESSORIES = ['edible-spoon', 'edible-straw', 'edible-bowl']
// Edit these steps to match your own recipe and supplier
const STEPS = [
  ['Mix', 'Grain flour (for example millet, wheat or rice) is mixed with water into a smooth dough.'],
  ['Shape', 'The dough is pressed into cup, spoon or bowl moulds.'],
  ['Bake', 'The moulds are baked until the shape is crisp and firm.'],
  ['Cool & check', 'Each piece cools, then is checked for cracks and strength.'],
  ['Pack', 'Pieces are packed in dry, clean packs so they stay crunchy.'],
]
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function EdibleCups() {
  const { addOrder } = useOrders()
  const addCup = (p) => addOrder({ product: 'edible', item: 'Edible Cup', size: `${p.name} (${p.size})`, qty: 1, customer: '', email: '' })
  const addExtra = (id, size) => { const p = byId(id); addOrder({ product: p.material, item: p.name, size, qty: 1, customer: '', email: '' }) }
  const btn = (p, x1, x2) => ({ label: `Choose ${p.name} (${p.size})`, x1, y1: 690, x2, y2: 755, onClick: () => addCup(p) })
  return (
    <>
      <section className="container banner">
        <ImageHotspots src={heroImg} alt="Coffee or milk in an edible cup" w={1672} h={801}
          spots={[{ label: 'Explore Products', x1: 119, y1: 507, x2: 411, y2: 570, onClick: () => go('range') }, { label: 'Learn More', x1: 437, y1: 507, x2: 663, y2: 570, to: '/about' }]} />
      </section>

      <section id="range" className="container banner">
        <ImageHotspots src={rangeImg} alt="Our edible cup range: small, medium and large" w={1831} h={859}
          spots={[btn(EDIBLE[0], 183, 466), btn(EDIBLE[1], 775, 1056), btn(EDIBLE[2], 1375, 1648)]} />
      </section>

      <section className="container price-strip" aria-label="Edible cup prices">
        <span className="life-pill life-1day">1-day use</span>
        {EDIBLE.map((e) => <span key={e.id} className="price-chip">{e.name} ({e.size}) <b>{formatINR(priceFor('edible-cup', `${e.name} (${e.size})`))}</b></span>)}
      </section>

      <section className="container">
        <SectionTitle title="Edible Extras" subtitle="Spoons, straws and bowls you can eat" />
        <div className="product-grid three">
          {ACCESSORIES.map((id) => { const p = byId(id); return <ProductCard key={id} img={p.img} art={p.art} name={p.name} size={p.size} sizes={p.sizes} prices={p.prices} unit={p.unit} life={p.life} note={p.blurb} buttonLabel="Add" onAdd={(sz) => addExtra(id, sz)} /> })}
        </div>
      </section>

      <section className="container how">
        <SectionTitle title="How edible cups are made" subtitle="From flour to cup in five steps" />
        <ol className="steps">
          {STEPS.map(([t, d], i) => <li key={t} className="card"><span className="step-n">{i + 1}</span><h3>{t}</h3><p className="muted">{d}</p></li>)}
        </ol>
      </section>

      <VideoSection />

      <section className="container banner">
        <ImageHotspots src={whyImg} alt="Why switch to edible cups" w={2172} h={724}
          spots={[{ label: 'Go Green Today', x1: 108, y1: 582, x2: 544, y2: 672, to: '/cart' }]} />
      </section>
    </>
  )
}
