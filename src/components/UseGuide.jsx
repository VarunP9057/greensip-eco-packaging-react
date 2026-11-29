import { Link } from 'react-router-dom'
import { CATALOG } from '../data/catalog.js'
import { LIFE_INFO, fromPrice, formatINR, priceFor } from '../data/pricing.js'

// "How long will you use it?" Two tiles that open the products made for that use. Prices come from pricing.js.
const TILES = [
  { life: '1day', lead: ['paper-bottle', '250 ml'], more: ['paper-cup', 'edible-cup'] },
  { life: '1year', lead: ['glass-classic', '700 ml'], more: ['glass-jar', 'glass-cup'] },
]
const name = (id) => CATALOG.find((c) => c.id === id).name

export default function UseGuide({ active }) {
  return (
    <div className="use-guide" role="group" aria-label="Choose by how long you will use it">
      {TILES.map(({ life, lead, more }) => (
        <Link key={life} to={`/search?use=${life}`} className={`card use-tile ${active === life ? 'on' : ''}`}>
          <span className={`life-pill life-${life}`}>{LIFE_INFO[life].title}</span>
          <h3>{name(lead[0])} {lead[1]} · {formatINR(priceFor(...lead))}</h3>
          <p className="muted">{LIFE_INFO[life].text}</p>
          <p className="small">{more.map((id) => `${name(id)} from ${formatINR(fromPrice(id))}`).join(' · ')}</p>
        </Link>
      ))}
    </div>
  )
}
