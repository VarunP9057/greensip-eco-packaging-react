// ===================== PRICES (Indian rupees, ₹) =====================
// Edit the numbers here and the whole site (cards, customiser, cart, database) follows.
// Keys are product ids from catalog.js. Inner keys are the size names used in the catalog.
export const PRICES = {
  // 1-day use: paper
  'paper-bottle': { '250 ml': 12, '500 ml': 18, '750 ml': 25 },
  'paper-cup': { '150 ml': 4, '250 ml': 6, '350 ml': 8 },
  'paper-straw': { 'Standard (6 mm)': 40, 'Wide (10 mm) for smoothies': 55 },
  // 1-day use: edible (you eat it after use)
  'edible-cup': { 'Small (100 ml)': 10, 'Medium (200 ml)': 15, 'Large (350 ml)': 20 },
  'edible-spoon': { Teaspoon: 3, 'Dessert spoon': 5 },
  'edible-straw': { Standard: 5 },
  'edible-bowl': { Small: 18, Large: 30 },
  // 1-year use: reusable glass
  'glass-classic': { '500 ml': 280, '700 ml': 350, '1000 ml': 450 },
  'glass-silicone': { '750 ml': 420 },
  'glass-travel': { '600 ml': 380 },
  'glass-cup': { '350 ml': 250 },
  'glass-infuser': { '500 ml': 480 },
  'glass-jar': { '250 ml': 150, '500 ml': 220 },
  'glass-straw': { 'Set of 4 with brush': 180 },
  'glass-brush': { Standard: 90 },
  'glass-lid': { Standard: 60 },
  'glass-sleeve': { 'Fits 500 to 750 ml': 220 },
  'glass-perfume': { '30 ml': 180, '50 ml': 260, '100 ml': 380 },
  'glass-wine': { '375 ml': 110, '750 ml': 160 },
}

// What the price is for (anything not listed here is "each")
export const UNIT = { 'paper-straw': 'per pack of 50', 'glass-straw': 'per set' }

// How long a product is meant to last
export const LIFE = { '1day': '1-day use', '1year': '1-year use' }
export const LIFE_INFO = {
  '1day': { title: '1-day use', text: 'Use it once, then recycle it or eat it. Light and cheap.' },
  '1year': { title: '1-year use', text: 'Reusable glass that lasts a year or more. Wash and use again.' },
}
export const LIFE_OF = {
  'paper-bottle': '1day', 'paper-cup': '1day', 'paper-straw': '1day',
  'edible-cup': '1day', 'edible-spoon': '1day', 'edible-straw': '1day', 'edible-bowl': '1day',
  'glass-classic': '1year', 'glass-silicone': '1year', 'glass-travel': '1year', 'glass-cup': '1year', 'glass-infuser': '1year',
  'glass-jar': '1year', 'glass-straw': '1year', 'glass-brush': '1year', 'glass-lid': '1year', 'glass-sleeve': '1year',
  'glass-perfume': '1year', 'glass-wine': '1year',
}

// Customisation: extra price per piece, and the choices shown in the customiser.
// logo = price to print your logo, engraving = price to print a name or text, fields = dropdowns [name, extra price]
export const CUSTOM = {
  'paper-bottle': { logo: 3, fields: [] },
  'glass-perfume': { logo: 40, engraving: 30, fields: [{ key: 'finish', label: 'Cap finish', choices: [['Silver', 0], ['Gold', 25], ['Black', 15]] }] },
  'glass-wine': { logo: 35, engraving: 30, fields: [{ key: 'closure', label: 'Closure', choices: [['Cork stopper', 0], ['Screw cap', 8]] }] },
  'glass-classic': { logo: 60, engraving: 40, fields: [{ key: 'finish', label: 'Lid', choices: [['Bamboo lid', 0], ['Steel lid', 25]] }] },
  'glass-travel': { logo: 60, engraving: 40, fields: [{ key: 'finish', label: 'Strap colour', choices: [['Brown', 0], ['Black', 0], ['Green', 0]] }] },
  'glass-cup': { logo: 50, engraving: 40, fields: [{ key: 'finish', label: 'Lid', choices: [['Bamboo lid', 0], ['Silicone lid', 15]] }] },
}

export const formatINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
export const priceFor = (id, size) => { const t = PRICES[id]; return t ? (t[size] ?? Object.values(t)[0]) : 0 }
export const fromPrice = (id) => Math.min(...Object.values(PRICES[id]))
