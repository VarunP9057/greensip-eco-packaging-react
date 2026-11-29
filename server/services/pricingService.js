import { SEED_CATALOG } from '../data/seedCatalog.js'

export const CUSTOM_RULES = {
  'paper-bottle': { logo: 3 },
  'glass-perfume': { logo: 40, engraving: 30, finishes: { Silver: 0, Gold: 25, Black: 15 } },
  'glass-wine': { logo: 35, engraving: 30, closures: { 'Cork stopper': 0, 'Screw cap': 8 } },
  'glass-classic': { logo: 60, engraving: 40, finishes: { 'Bamboo lid': 0, 'Steel lid': 25 } },
  'glass-travel': { logo: 60, engraving: 40, finishes: { Brown: 0, Black: 0, Green: 0 } },
  'glass-cup': { logo: 50, engraving: 40, finishes: { 'Bamboo lid': 0, 'Silicone lid': 15 } },
}

export const DELIVERY_RATES = {
  'Standard Carbon-Neutral': { minOrderForFree: 499, fee: 40 },
  'Express Green Delivery': { minOrderForFree: 999, fee: 80 },
  'Zero-Waste Cycle Courier': { minOrderForFree: 699, fee: 60 },
}

export const COUPONS = {
  'GREENSIP10': { type: 'percent', value: 10, minSpend: 200, label: '10% Eco Discount' },
  'ZEROPLASTIC': { type: 'flat', value: 50, minSpend: 300, label: '₹50 Earth Day Credit' },
  'FIRSTSIP': { type: 'percent', value: 15, minSpend: 400, label: '15% Welcome Offer' },
}

/**
 * Calculates authoritative, server-verified price for a single order item.
 * NEVER trusts pricing sent from the client.
 */
export function calculateItemPrice(item) {
  const catalogItem = SEED_CATALOG.find((c) => c.id === item.productId || c.name === item.name)
  if (!catalogItem) {
    throw new Error(`Product not recognized: ${item.name || item.productId}`)
  }

  const chosenSize = item.size || catalogItem.size
  const basePrice = catalogItem.prices[chosenSize] ?? Object.values(catalogItem.prices)[0]
  if (basePrice == null) {
    throw new Error(`Invalid size ${chosenSize} for product ${catalogItem.name}`)
  }

  const rules = CUSTOM_RULES[catalogItem.id] || {}
  let unit = basePrice

  // Add logo cost if applied
  if (item.logo && rules.logo) {
    unit += rules.logo
  }

  // Add engraving cost if applied
  if (item.engraving && rules.engraving) {
    unit += rules.engraving
  }

  // Add finish cost if applied
  if (item.finish && rules.finishes && rules.finishes[item.finish]) {
    unit += rules.finishes[item.finish]
  }

  // Add closure cost if applied
  if (item.closure && rules.closures && rules.closures[item.closure]) {
    unit += rules.closures[item.closure]
  }

  const qty = Math.max(1, Math.floor(Number(item.qty)) || 1)
  const total = unit * qty

  return {
    productId: catalogItem.id,
    name: catalogItem.name,
    material: catalogItem.material,
    size: chosenSize,
    qty,
    unitPrice: unit,
    total,
    cap: item.cap || '',
    color: item.color || '',
    finish: item.finish || '',
    closure: item.closure || '',
    engraving: item.engraving || '',
    logo: item.logo || '',
    usage: item.usage || '',
    packaging: item.packaging || 'Standard Eco Kraft',
  }
}

/**
 * Validates entire checkout payload and computes subtotal, delivery, discount, and final amount.
 */
export function validateAndPriceOrder({ items, deliveryMethod = 'Standard Carbon-Neutral', discountCode = '' }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order items must be a non-empty array')
  }

  const validatedItems = items.map(calculateItemPrice)
  const subtotal = validatedItems.reduce((acc, it) => acc + it.total, 0)

  // Delivery charge calculation
  const deliveryConfig = DELIVERY_RATES[deliveryMethod] || DELIVERY_RATES['Standard Carbon-Neutral']
  const deliveryCharge = subtotal >= deliveryConfig.minOrderForFree ? 0 : deliveryConfig.fee

  // Discount calculation
  let discount = 0
  let appliedCode = ''
  if (discountCode) {
    const cleanCode = String(discountCode).trim().toUpperCase()
    const coupon = COUPONS[cleanCode]
    if (coupon && subtotal >= coupon.minSpend) {
      appliedCode = cleanCode
      discount = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value
      discount = Math.min(discount, subtotal) // discount cannot exceed subtotal
    }
  }

  const totalAmount = Math.max(0, subtotal + deliveryCharge - discount)

  return {
    items: validatedItems,
    subtotal,
    deliveryCharge,
    deliveryMethod,
    discount,
    discountCode: appliedCode,
    totalAmount,
  }
}

