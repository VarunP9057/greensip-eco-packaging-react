// Smart suggestions: reads what the customer types and picks the best product and size.
// Rule based, so it works offline with no API key.

const has = (t, words) => words.some((w) => t.includes(w))

const DRINKS = [
  { id: 'cold-coffee', label: 'cold coffee', words: ['cold coffee', 'iced coffee', 'cold brew', 'frappe', 'iced latte'] },
  { id: 'espresso', label: 'espresso', words: ['espresso', 'shot'] },
  { id: 'hot-coffee', label: 'hot coffee', words: ['coffee', 'latte', 'cappuccino', 'americano', 'mocha'] },
  { id: 'tea', label: 'tea', words: ['tea', 'chai', 'hot chocolate', 'cocoa'] },
  { id: 'juice', label: 'fruit juice', words: ['juice', 'lemonade', 'mojito', 'fruit', 'coconut'] },
  { id: 'shake', label: 'shake or smoothie', words: ['shake', 'smoothie', 'lassi', 'buttermilk'] },
  { id: 'dessert', label: 'ice cream or dessert', words: ['ice cream', 'dessert', 'sundae', 'pudding', 'soup'] },
  { id: 'water', label: 'water', words: ['water', 'hydrate', 'sip'] },
]

const detectDrink = (t) => DRINKS.find((d) => has(t, d.words)) || null
const detectContext = (t) => {
  if (has(t, ['gym', 'travel', 'trip', 'hike', 'trek', 'sport', 'run', 'long'])) return 'active'
  if (has(t, ['kid', 'child', 'school', 'small', 'mini', 'sample'])) return 'small'
  if (has(t, ['office', 'desk', 'work', 'meeting'])) return 'desk'
  return 'normal'
}

const REASON = {
  paper: 'Light to carry, and you can add your own logo and colours.',
  glass: 'Reusable and long lasting. Add a silicone cover so it will not break when dropped.',
  edible: 'Drink it, then eat the cup. Zero waste.',
}

function paperPick(drink, ctx) {
  let size = '500 ml'
  if (ctx === 'active') size = '750 ml'
  else if (ctx === 'small') size = '250 ml'
  else if (['hot-coffee', 'tea', 'espresso', 'dessert'].includes(drink?.id)) size = '250 ml'
  else if (drink?.id === 'water') size = ctx === 'desk' ? '500 ml' : '750 ml'
  const usage = drink?.id === 'water' ? 'water' : ['juice', 'shake'].includes(drink?.id) ? 'juice' : drink ? 'coffee' : 'water'
  const why = `A ${size} bottle fits ${drink ? drink.label : 'everyday drinks'}${ctx === 'active' ? ' when you are on the move' : ctx === 'small' ? ' for a smaller serving' : ''}.`
  return { product: 'paper', item: 'Custom Paper Bottle', size, usage, reason: `${why} ${REASON.paper}` }
}

function glassPick(drink, ctx) {
  let item = 'Classic Bottle', size = '500 ml'
  if (ctx === 'active') { item = 'Silicone Cover'; size = '750 ml' }
  else if (ctx === 'small') { item = 'Glass Cup'; size = '350 ml' }
  else if (['hot-coffee', 'tea'].includes(drink?.id)) { item = 'Glass Cup'; size = '350 ml' }
  else if (drink?.id === 'water' && ctx === 'normal') { item = 'Travel Bottle'; size = '600 ml' }
  return { product: 'glass', item, size, reason: `The ${item} (${size}) works well for ${drink ? drink.label : 'daily drinks'}. ${REASON.glass}` }
}

function ediblePick(drink) {
  const id = drink?.id
  let name = 'Medium', size = '200 ml'
  if (id === 'espresso') { name = 'Small'; size = '100 ml' }
  else if (['cold-coffee', 'juice', 'shake'].includes(id)) { name = 'Large'; size = '350 ml' }
  return { product: 'edible', item: 'Edible Cup', size: `${name} (${size})`, reason: `The ${name.toLowerCase()} cup (${size}) suits ${drink ? drink.label : 'most drinks'}. ${REASON.edible}` }
}

// which product is best when the customer has no preference
const BEST = { 'cold-coffee': 'paper', juice: 'paper', shake: 'edible', 'hot-coffee': 'edible', espresso: 'edible', tea: 'edible', dessert: 'edible' }

export function recommend(text, pref = 'any') {
  const t = text.toLowerCase()
  const drink = detectDrink(t)
  const ctx = detectContext(t)
  const all = { paper: paperPick(drink, ctx), glass: glassPick(drink, ctx), edible: ediblePick(drink) }
  let bestKey = BEST[drink?.id] || (ctx === 'active' ? 'paper' : drink?.id === 'water' ? 'glass' : 'paper')
  if (has(t, ['logo', 'brand', 'event', 'party', 'wedding', 'gift'])) bestKey = 'paper'
  if (pref !== 'any') bestKey = pref
  const note = pref !== 'any' ? `You asked for ${pref === 'paper' ? 'a paper bottle' : pref === 'glass' ? 'a glass bottle' : 'an edible cup'}, so here is the best size for ${drink ? drink.label : 'your drink'}.`
    : drink ? `For ${drink.label}, we suggest:` : 'We could not spot a drink, so here is a popular all-rounder:'
  return { drink, note, best: all[bestKey], alts: Object.keys(all).filter((k) => k !== bestKey).map((k) => all[k]) }
}
