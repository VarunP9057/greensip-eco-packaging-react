import { CATALOG } from './catalog.js'
import glassClassic from '../assets/cut/glass_classic.png'
import glassSilicone from '../assets/cut/glass_silicone.png'
import glassTravel from '../assets/cut/glass_travel.png'
import glassCup from '../assets/cut/glass_cup.png'
import edibleSmall from '../assets/cut/edible_small.png'
import edibleMedium from '../assets/cut/edible_medium.png'
import edibleLarge from '../assets/cut/edible_large.png'

export const CAPS = [
  { value: 'green', label: 'Forest Green Cap', swatch: '#354B32', desc: 'Precision satin leak-proof seal', badge: 'Signature' },
  { value: 'bamboo', label: 'FSC Teak & Bamboo', swatch: '#C8A97E', desc: 'Organic solid wood turned cap', badge: 'Natural Wood' },
  { value: 'walnut', label: 'Smoked Walnut Cap', swatch: '#6B4A34', desc: 'Artisanal dark wood screw top', badge: 'Luxury Wood' },
  { value: 'beige', label: 'Warm Beige Satin', swatch: '#F3EBDD', desc: 'Minimalist soft-touch seal', badge: 'Minimal' },
  { value: 'loop', label: 'Carabiner Adventure Loop', swatch: '#354B32', desc: 'Stainless steel + wood carry ring', badge: 'Active' },
  { value: 'spout', label: 'Active Sports Flip Spout', swatch: '#354B32', desc: 'Ergonomic quick-sip mechanism', badge: 'Gym & Sports' },
]

export const COLORS = [
  { value: 'kraft', label: 'Warm Beige Kraft', swatch: '#F3EBDD', type: 'paper', desc: 'Classic unbleached natural tree cellulose', badge: '100% Circular' },
  { value: 'wood-oak', label: 'Nordic Oak Wood', swatch: '#C8A97E', type: 'wood', desc: 'Warm Scandinavian honey oak with natural grain', badge: 'Wood Grain' },
  { value: 'wood-walnut', label: 'Smoked Walnut Wood', swatch: '#6B4A34', type: 'wood', desc: 'Deep artisanal dark walnut wood grain', badge: 'Artisanal Wood' },
  { value: 'wood-birch', label: 'Pale Birch Wood', swatch: '#E8DBC5', type: 'wood', desc: 'Creamy Nordic birch bark with fine grain', badge: 'Light Wood' },
  { value: 'green', label: 'Forest Green Matte', swatch: '#354B32', type: 'matte', desc: 'Velvety organic pine forest tone', badge: 'Signature' },
  { value: 'sand', label: 'Desert Sand Dune', swatch: '#DECDB6', type: 'earth', desc: 'Warm unbleached desert dune pigment', badge: 'Mineral' },
  { value: 'terracotta', label: 'Baked Terracotta', swatch: '#A75D43', type: 'earth', desc: 'Natural fired clay ceramic tone', badge: 'Warm Clay' },
  { value: 'charcoal', label: 'Charcoal Mineral', swatch: '#2E352F', type: 'mineral', desc: 'Deep volcanic mineral cellulose', badge: 'Sleek' },
]
export const PAPER_SIZES = ['250 ml', '500 ml', '750 ml']
// recommended size for each usage
export const USAGE = [
  { value: 'water', label: 'Water', size: '750 ml' },
  { value: 'juice', label: 'Juice', size: '500 ml' },
  { value: 'coffee', label: 'Coffee', size: '250 ml' },
]
export const GLASS = [
  { id: 'g1', name: 'Classic Bottle', size: '500 ml', img: glassClassic },
  { id: 'g2', name: 'Silicone Cover', size: '750 ml', img: glassSilicone },
  { id: 'g3', name: 'Travel Bottle', size: '600 ml', img: glassTravel },
  { id: 'g4', name: 'Glass Cup', size: '350 ml', img: glassCup },
]
export const EDIBLE = [
  { id: 'e1', name: 'Small', size: '100 ml', use: 'Perfect for Espresso', img: edibleSmall },
  { id: 'e2', name: 'Medium', size: '200 ml', use: 'Ideal for Coffee & Tea', img: edibleMedium, recommended: true },
  { id: 'e3', name: 'Large', size: '350 ml', use: 'Great for Cold Drinks', img: edibleLarge },
]

export const sizeOptions = (order) => {
  const c = CATALOG.find((x) => x.name === order.item)
  if (c && c.sizes.length) return c.sizes
  if (order.product === 'paper') return PAPER_SIZES
  if (order.product === 'edible') return EDIBLE.map((e) => `${e.name} (${e.size})`)
  return [order.size]
}
