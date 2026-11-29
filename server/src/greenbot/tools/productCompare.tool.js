import { searchProducts } from '../services/product.service.js'

export async function executeProductCompare(userMessage, filters = {}) {
  // Retrieve sample paper bottle and sample glass carafe/bottle
  const paperItems = await searchProducts({ material: 'paper' })
  const glassItems = await searchProducts({ material: 'glass' })

  const paper = paperItems[0] || { name: 'Scandinavian Paper Bottle', price: 24, material: 'paper' }
  const glass = glassItems[0] || { name: 'Borosilicate Glass Carafe', price: 420, material: 'glass' }

  const comparisonTable = {
    title: 'Paper Bottle vs Borosilicate Glass Comparison',
    headers: ['Feature', 'Molded Paper Bottle', 'Borosilicate Glass'],
    rows: [
      { feature: 'Primary Material', val1: 'FSC Scandinavian Cellulose & Plant Wax', val2: 'Type 3.3 Pharmaceutical Borosilicate' },
      { feature: 'Ideal Use', val1: 'Lightweight on-the-go cold hydration', val2: 'Home, office, hot tea & cold beverages' },
      { feature: 'Thermal Range', val1: 'Up to 60°C (Not for boiling liquids)', val2: '-20°C to 150°C (Thermal shock resistant)' },
      { feature: 'Durability / Lifespan', val1: 'Up to 30 days refillable, 100% compostable', val2: 'Multi-year reusable, dishwasher safe' },
      { feature: 'End of Life', val1: 'Composts in 90-180 days in soil', val2: 'Infinitely recyclable' },
      { feature: 'Base Price', val1: `₹${paper.price}`, val2: `₹${glass.price}` },
    ],
  }

  const summary = `Here is a side-by-side comparison of GreenSip Paper vs Glass:
• **Scandinavian Paper Bottle (from ₹${paper.price})**: Ultra-lightweight, 100% compostable in 90-180 days, sealed with food-grade carnauba plant-wax. Perfect for festivals, running, and cold drinks.
• **Borosilicate Glass (from ₹${glass.price})**: Thermal shock resistant (-20°C to 150°C), multi-year lifespan, completely inert with zero microplastic risk.`

  return {
    products: [paper, glass],
    comparisonTable,
    summary,
  }
}

export default { executeProductCompare }
