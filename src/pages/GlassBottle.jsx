import { useState } from 'react'
import { useOrders } from '../context/OrdersContext.jsx'
import Button from '../components/Button.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import ProductCard from '../components/ProductCard.jsx'
import RadioGroup from '../components/RadioGroup.jsx'
import { CheckIcon, DiamondIcon, LeafLogo, RecycleIcon, ShieldIcon } from '../components/Icons.jsx'
import { CATALOG, GLASS_CATEGORIES } from '../data/catalog.js'
import ImageHotspots from '../components/ImageHotspots.jsx'
import CustomizeModal from '../components/CustomizeModal.jsx'
import UseGuide from '../components/UseGuide.jsx'
import heroImg from '../assets/glass_banner_hero.jpg'
import globeImg from '../assets/glass_globe.jpg'

const glassItems = CATALOG.filter((c) => c.material === 'glass')
const essentials = glassItems.filter((c) => c.category === 'essential')

export default function GlassBottle() {
  const { addOrder } = useOrders()
  const [cat, setCat] = useState('all')
  const [custom, setCustom] = useState(null) // { product, size } while the customiser is open
  const add = (p, size, extra) => addOrder({ product: 'glass', item: p.name, size: size || p.size, qty: 1, customer: '', email: '', ...extra })
  const addCustom = async (p, o) => { await add(p, o.size, o); setCustom(null) }
  const shown = glassItems.filter((c) => c.category !== 'essential' && (cat === 'all' || c.category === cat))
  return (
    <>
      <section className="container banner">
        <ImageHotspots src={heroImg} alt="The Beauty of Glass, Inspired by a Greener Tomorrow" w={1024} h={384}
          spots={[{ label: 'Explore Collection', x1: 56, y1: 258, x2: 218, y2: 288, onClick: () => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }]} />
      </section>

      <section className="container features">
        <span><DiamondIcon size={30} />Premium Quality</span><span><RecycleIcon size={30} />Eco-Friendly</span><span><ShieldIcon size={30} />Leak-Proof</span>
      </section>

      <section id="collection" className="container">
        <SectionTitle title="Our Glass Collection" subtitle="Pick a type: water, perfume, wine, cups and jars. Prices are in rupees (₹)." />
        <UseGuide active="1year" />
        <RadioGroup hideLegend legend="Glass type" name="gcat" value={cat} onChange={setCat} options={GLASS_CATEGORIES} />
        <p className="muted small count">{shown.length} products</p>
        <div className="product-grid">
          {shown.map((p) => (
            <ProductCard key={p.id} img={p.img} art={p.art} framed={p.framed} name={p.name} size={p.size} sizes={p.sizes}
              prices={p.prices} unit={p.unit} life={p.life}
              tag={p.custom ? 'Custom logo' : undefined} note={p.sizes.length > 1 ? '' : p.blurb}
              buttonLabel={p.customOnly ? 'Customize' : 'Add'} onAdd={(sz) => (p.customOnly ? setCustom({ product: p, size: sz }) : add(p, sz))}
              onCustomize={p.custom && !p.customOnly ? (sz) => setCustom({ product: p, size: sz }) : undefined} />
          ))}
        </div>
      </section>

      <section className="container">
        <SectionTitle title="Glass Essentials" subtitle="Everything that goes with your glass bottle" />
        <div className="product-grid">
          {essentials.map((p) => <ProductCard key={p.id} img={p.img} art={p.art} framed={p.framed} prices={p.prices} unit={p.unit} life={p.life} name={p.name} size={p.size} sizes={p.sizes} note={p.blurb} buttonLabel="Add" onAdd={(sz) => add(p, sz)} />)}
        </div>
      </section>

      <section className="container why-panel mint-panel">
        <img src={globeImg} alt="Green Earth" />
        <div>
          <h2>Why Choose Glass?</h2>
          <ul className="checks"><li><CheckIcon size={22} />100% Reusable</li><li><CheckIcon size={22} />No Plastic Waste</li><li><CheckIcon size={22} />Keeps Drinks Fresh</li></ul>
          <Button to="/cart">Make a Greener Choice</Button>
        </div>
      </section>
      {custom && <CustomizeModal product={custom.product} size={custom.size} onClose={() => setCustom(null)} onAdd={(o) => addCustom(custom.product, o)} />}
    </>
  )
}
