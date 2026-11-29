import { recommend } from './recommend.js'
import { photoFor } from './photos.js'
import { PRICES, UNIT, LIFE_OF } from './pricing.js'
import glassClassic from '../assets/cut/glass_classic.png'
import glassSilicone from '../assets/cut/glass_silicone.png'
import glassTravel from '../assets/cut/glass_travel.png'
import glassCup from '../assets/cut/glass_cup.png'
import edibleMedium from '../assets/cut/edible_medium.png'
import paperBottle from '../assets/cut/paper_bottle.png'

export const MATERIAL = { paper: 'Paper', glass: 'Glass', edible: 'Edible' }

// Every product in the shop. Search, suggestions and the cart all read from this list.
// uses = drink ids from recommend.js, pairs = products that go well together
export const CATALOG = [
  { id: 'paper-bottle', material: 'paper', name: 'Custom Paper Bottle', sizes: ['250 ml', '500 ml', '750 ml'], size: '500 ml', img: paperBottle,
    tags: ['bottle', 'custom', 'logo', 'brand', 'gift', 'event', 'party', 'travel', 'gym', 'office', 'kids', 'water', 'juice', 'coffee', 'cold'],
    uses: ['cold-coffee', 'juice', 'water', 'shake'], blurb: 'Light to carry, with your own logo and colours.', pairs: ['paper-straw', 'paper-cup'] },
  { id: 'paper-cup', material: 'paper', name: 'Paper Cup with Lid', sizes: ['150 ml', '250 ml', '350 ml'], size: '250 ml', art: 'paper-cup',
    tags: ['cup', 'lid', 'takeaway', 'cafe', 'hot', 'coffee', 'tea', 'chai', 'office'],
    uses: ['hot-coffee', 'tea', 'espresso'], blurb: 'A snug lid makes it easy to carry hot drinks.', pairs: ['edible-spoon', 'paper-straw'] },
  { id: 'paper-straw', material: 'paper', name: 'Paper Straw Pack', sizes: ['Standard (6 mm)', 'Wide (10 mm) for smoothies'], size: 'Standard (6 mm)', art: 'paper-straw',
    tags: ['straw', 'party', 'cafe', 'juice', 'smoothie', 'cold', 'drink'],
    uses: ['cold-coffee', 'juice', 'shake', 'water'], blurb: 'A simple swap for plastic straws in cold drinks.', pairs: ['paper-bottle'] },
  { id: 'glass-classic', material: 'glass', custom: true, name: 'Classic Bottle', sizes: ['500 ml', '700 ml', '1000 ml'], size: '500 ml', img: glassClassic,
    tags: ['bottle', 'water', 'home', 'office', 'desk', 'juice', 'cold', 'reusable', 'litre', 'large', 'big', 'gym', 'hydration'],
    uses: ['water', 'juice', 'cold-coffee'], blurb: 'Clear, reusable and easy to clean. Choose 500 ml, 700 ml or 1 litre. Lasts a year.', pairs: ['glass-sleeve', 'glass-brush'] },
  { id: 'glass-silicone', material: 'glass', name: 'Silicone Cover', sizes: ['750 ml'], size: '750 ml', img: glassSilicone,
    tags: ['bottle', 'water', 'gym', 'travel', 'sport', 'drop', 'unbreakable', 'cover', 'sleeve'],
    uses: ['water'], blurb: 'The cover protects the glass if you drop it.', pairs: ['glass-brush', 'glass-lid'] },
  { id: 'glass-travel', material: 'glass', custom: true, name: 'Travel Bottle', sizes: ['600 ml'], size: '600 ml', img: glassTravel,
    tags: ['bottle', 'travel', 'trip', 'water', 'strap', 'carry', 'hike'],
    uses: ['water', 'juice'], blurb: 'A carry strap makes it easy to take anywhere.', pairs: ['glass-sleeve'] },
  { id: 'glass-cup', material: 'glass', custom: true, name: 'Glass Cup', sizes: ['350 ml'], size: '350 ml', img: glassCup,
    tags: ['cup', 'mug', 'hot', 'coffee', 'tea', 'home', 'lid'],
    uses: ['hot-coffee', 'tea'], blurb: 'A cup with a bamboo lid for hot drinks at home or work.', pairs: ['glass-straw'] },
  { id: 'glass-straw', material: 'glass', name: 'Glass Straw Set', sizes: ['Set of 4 with brush'], size: 'Set of 4 with brush', art: 'glass-straw',
    tags: ['straw', 'reusable', 'smoothie', 'juice', 'cold', 'drink', 'gift'],
    uses: ['cold-coffee', 'juice', 'shake', 'water'], blurb: 'Reusable straws that you wash and use again.', pairs: ['glass-brush'] },
  { id: 'glass-brush', material: 'glass', name: 'Bottle Cleaning Brush', sizes: ['Standard'], size: 'Standard', art: 'glass-brush',
    tags: ['brush', 'clean', 'wash', 'care', 'bottle'], uses: [], blurb: 'Reaches the bottom of narrow bottles.', pairs: ['glass-classic'] },
  { id: 'glass-infuser', material: 'glass', name: 'Fruit Infuser Bottle', sizes: ['500 ml'], size: '500 ml', art: 'glass-infuser',
    tags: ['infuser', 'fruit', 'detox', 'lemon', 'flavour', 'water', 'bottle', 'gift'],
    uses: ['water', 'juice'], blurb: 'Add fruit or mint to make plain water taste better.', pairs: ['glass-brush'] },
  { id: 'glass-lid', material: 'glass', name: 'Spare Bamboo Lid', sizes: ['Standard'], size: 'Standard', art: 'glass-lid',
    tags: ['lid', 'cap', 'bamboo', 'spare', 'replacement'], uses: [], blurb: 'A spare lid in case yours gets lost.', pairs: ['glass-classic'] },
  { id: 'glass-sleeve', material: 'glass', name: 'Carry Sleeve', sizes: ['Fits 500 to 750 ml'], size: 'Fits 500 to 750 ml', art: 'glass-sleeve',
    tags: ['sleeve', 'bag', 'carry', 'cover', 'protect', 'travel', 'gym', 'gift'], uses: ['water'], blurb: 'A padded sleeve to keep the bottle safe in your bag.', pairs: ['glass-classic'] },
  { id: 'glass-jar', material: 'glass', name: 'Glass Jar with Lid', sizes: ['250 ml', '500 ml'], size: '250 ml', art: 'glass-jar',
    tags: ['jar', 'smoothie', 'oats', 'storage', 'lunch', 'dessert', 'gift'],
    uses: ['shake', 'dessert', 'juice'], blurb: 'For smoothies, overnight oats or desserts to go.', pairs: ['glass-straw'] },
  { id: 'glass-perfume', material: 'glass', custom: true, customOnly: true, name: 'Perfume Bottle', sizes: ['30 ml', '50 ml', '100 ml'], size: '50 ml', art: 'glass-perfume',
    tags: ['perfume', 'fragrance', 'scent', 'spray', 'atomiser', 'cologne', 'attar', 'gift', 'luxury', 'cosmetic', 'bottle'], uses: [], blurb: 'A weighty glass bottle with a fine-mist spray cap. Add your own logo.', pairs: [] },
  { id: 'glass-wine', material: 'glass', custom: true, customOnly: true, name: 'Wine Bottle', sizes: ['375 ml', '750 ml'], size: '750 ml', art: 'glass-wine',
    tags: ['wine', 'red wine', 'white wine', 'vineyard', 'bar', 'restaurant', 'cork', 'gift', 'bottle', 'alcohol'], uses: [], blurb: 'Classic dark glass with a cork-ready neck. Add your own logo.', pairs: [] },
  { id: 'edible-cup', material: 'edible', name: 'Edible Cup', sizes: ['Small (100 ml)', 'Medium (200 ml)', 'Large (350 ml)'], size: 'Medium (200 ml)', img: edibleMedium,
    tags: ['cup', 'coffee', 'tea', 'hot', 'cold', 'ice cream', 'dessert', 'party', 'event', 'zero waste', 'eat'],
    uses: ['hot-coffee', 'espresso', 'tea', 'dessert', 'cold-coffee', 'juice', 'shake'], blurb: 'Drink it, then eat the cup. Zero waste.', pairs: ['edible-spoon', 'paper-straw'] },
  { id: 'edible-spoon', material: 'edible', name: 'Edible Spoon', sizes: ['Teaspoon', 'Dessert spoon'], size: 'Dessert spoon', art: 'edible-spoon',
    tags: ['spoon', 'cutlery', 'dessert', 'ice cream', 'party', 'event', 'eat', 'zero waste'],
    uses: ['dessert'], blurb: 'Stir your drink or eat your dessert, then eat the spoon.', pairs: ['edible-bowl'] },
  { id: 'edible-straw', material: 'edible', name: 'Edible Straw', sizes: ['Standard'], size: 'Standard', art: 'edible-straw',
    tags: ['straw', 'drink', 'cold', 'juice', 'smoothie', 'party', 'eat', 'zero waste'],
    uses: ['cold-coffee', 'juice', 'shake'], blurb: 'Sip with it, then snack on it.', pairs: ['edible-cup'] },
  { id: 'edible-bowl', material: 'edible', name: 'Edible Bowl', sizes: ['Small', 'Large'], size: 'Small', art: 'edible-bowl',
    tags: ['bowl', 'plate', 'dessert', 'ice cream', 'soup', 'party', 'event', 'eat', 'zero waste'],
    uses: ['dessert'], blurb: 'Serve ice cream or snacks, with no dishes to wash.', pairs: ['edible-spoon'] },
]
// a real photo dropped into src/assets/photos/<id>.jpg replaces the picture or drawing
CATALOG.forEach((c) => { const p = photoFor(c.id); if (p) { c.img = p; delete c.art; c.framed = /\.(jpe?g|webp)(\?|$)/i.test(p) } })
// price (Indian rupees), what the price is for, and how long the product lasts: see pricing.js
CATALOG.forEach((c) => { c.prices = PRICES[c.id]; c.unit = UNIT[c.id] || 'each'; c.life = LIFE_OF[c.id] })
export const GLASS_CATEGORIES = [
  { value: 'all', label: 'All' }, { value: 'water', label: 'Water' }, { value: 'perfume', label: 'Perfume' }, { value: 'wine', label: 'Wine' }, { value: 'cups', label: 'Cups & Jars' },
]
const CAT = { 'glass-classic': 'water', 'glass-silicone': 'water', 'glass-travel': 'water', 'glass-infuser': 'water', 'glass-perfume': 'perfume', 'glass-wine': 'wine',
  'glass-cup': 'cups', 'glass-jar': 'cups', 'glass-straw': 'essential', 'glass-brush': 'essential', 'glass-lid': 'essential', 'glass-sleeve': 'essential' }
CATALOG.forEach((c) => { if (CAT[c.id]) c.category = CAT[c.id] })
export const byId = (id) => CATALOG.find((c) => c.id === id)

const STOP = new Set(['i', 'want', 'need', 'for', 'a', 'an', 'the', 'of', 'to', 'some', 'something', 'my', 'me', 'best', 'good', 'what', 'is', 'and', 'with', 'in', 'on', 'please', 'can', 'you', 'get', 'buy', 'looking', 'find', 'show'])
const clean = (q) => q.toLowerCase().replace(/(\d+(?:\.\d+)?)\s*(ml|litres?|liters?|l)\b/g, (m, n, u) => (u === 'ml' ? n : String(Math.round(n * 1000))))
const tokens = (q) => clean(q).split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t))
const firstNum = (s) => Number((s.match(/\d+/) || [0])[0])

function chooseSize(item, q, drink, nums) {
  if (nums.length) {
    const target = nums[0]
    return item.sizes.slice().sort((a, b) => Math.abs(firstNum(a) - target) - Math.abs(firstNum(b) - target))[0]
  }
  if (drink && item.id === 'paper-bottle') return recommend(q, 'paper').best.size
  if (drink && item.id === 'edible-cup') return recommend(q, 'edible').best.size
  return item.size
}

export function searchCatalog(q) {
  const toks = tokens(q)
  const nums = toks.filter((t) => /^\d+$/.test(t)).map(Number)
  const rec = recommend(q)
  const drink = rec.drink

  const scored = CATALOG.map((item) => {
    let score = 0
    const name = item.name.toLowerCase()
    toks.forEach((t) => {
      if (/^\d+$/.test(t)) { if (item.sizes.some((z) => firstNum(z) === Number(t))) score += 4; return }
      if (name.includes(t)) score += 5
      if (item.tags.some((g) => g === t || (t.length >= 4 && g.length >= 4 && (g.includes(t) || t.includes(g))))) score += 3
    })
    if (drink && item.uses.includes(drink.id)) score += 4
    return { item, score }
  }).sort((a, b) => b.score - a.score)

  const why = (item) => `${item.blurb}${drink && item.uses.includes(drink.id) ? ` A good fit for ${drink.label}.` : ''}`
  const entry = (item) => ({ item, size: chooseSize(item, q, drink, nums), reason: why(item), usage: drink ? rec.best.usage : undefined })

  // best overall pick
  let pickItem
  if (drink) pickItem = rec.best.product === 'paper' ? byId('paper-bottle') : rec.best.product === 'edible' ? byId('edible-cup') : CATALOG.find((c) => c.name === rec.best.item) || byId('glass-classic')
  else pickItem = scored[0].score > 0 ? scored[0].item : null
  // when a size is typed, the product that has that size wins
  if (nums.length && scored[0].score > 0) pickItem = scored[0].item

  const byMaterial = {}
  Object.keys(MATERIAL).forEach((m) => {
    const best = scored.find((s) => s.item.material === m && s.score > 0) || scored.find((s) => s.item.material === m)
    byMaterial[m] = { ...entry(best.item), matched: best.score > 0 }
  })
  const results = scored.filter((s) => s.score > 0).map((s) => s.item)
  const pick = pickItem ? { ...entry(pickItem), size: pickItem.id === 'paper-bottle' && drink ? rec.best.size : chooseSize(pickItem, q, drink, nums) } : null
  return { toks, drink, pick, byMaterial, results, hasNumber: nums.length > 0 }
}
