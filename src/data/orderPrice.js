import { CATALOG } from './catalog.js'
import { CUSTOM, priceFor } from './pricing.js'

// Price of one order line: size price + logo + text + chosen options, times the quantity.
// Used when an order is saved, so the unit price and total go into the database with the order.
export function priceOrder(order) {
  const item = CATALOG.find((c) => c.name === order.item)
  const qty = Math.max(1, Math.floor(Number(order.qty)) || 1)
  if (!item) return { unitPrice: 0, total: 0 }
  const cfg = CUSTOM[item.id] || {}
  let unit = priceFor(item.id, order.size)
  if (order.logo && cfg.logo) unit += cfg.logo
  if (order.engraving && cfg.engraving) unit += cfg.engraving
  ;(cfg.fields || []).forEach((f) => { const hit = f.choices.find(([v]) => v === order[f.key]); if (hit) unit += hit[1] })
  return { unitPrice: unit, total: unit * qty }
}
