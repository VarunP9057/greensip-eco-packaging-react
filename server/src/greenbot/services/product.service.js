import mongoose from 'mongoose'
import Product from '../../../models/Product.js'
import { SEED_CATALOG } from '../../../data/seedCatalog.js'

/**
 * Product Service for GreenBot
 * Handles structured queries, fuzzy searches, and price filtering.
 */
export async function searchProducts(filters = {}) {
  try {
    let products = []

    if (mongoose.connection.readyState === 1) {
      const query = { inStock: true }
      if (filters.material) query.material = filters.material
      if (filters.category && filters.category !== 'all') query.category = filters.category
      if (filters.capacity) {
        query.$or = [
          { size: { $regex: filters.capacity, $options: 'i' } },
          { sizes: { $regex: filters.capacity, $options: 'i' } },
        ]
      }
      try {
        products = await Product.find(query).lean()
      } catch {
        products = []
      }
    }

    if (!products || products.length === 0) {
      products = SEED_CATALOG.filter((p) => {
        if (filters.material && p.material !== filters.material) return false
        if (filters.category && filters.category !== 'all' && p.category !== filters.category) return false
        return true
      })
    }

    // Post-filter by price if requested
    if (filters.maxPrice || filters.minPrice) {
      products = products.filter((p) => {
        const prices = p.prices instanceof Map ? Object.fromEntries(p.prices) : (p.prices || {})
        const firstPrice = Object.values(prices)[0] || (p.material === 'glass' ? 380 : (p.material === 'paper' ? 24 : 120))
        if (filters.maxPrice && firstPrice > filters.maxPrice) return false
        if (filters.minPrice && firstPrice < filters.minPrice) return false
        return true
      })
    }

    // Text search if general search term present
    if (filters.query) {
      const q = filters.query.toLowerCase()
      // Skip filtering out if query is broad
      if (!q.includes('show') && !q.includes('find') && !q.includes('product') && !q.includes('bottle')) {
        products = products.filter((p) =>
          p.name.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          (p.blurb && p.blurb.toLowerCase().includes(q)) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
        )
      }
    }

    // Format products for UI
    return products.slice(0, 6).map((p) => {
      const prices = p.prices instanceof Map ? Object.fromEntries(p.prices) : (p.prices || {})
      const priceVal = Object.values(prices)[0] || 24
      return {
        id: p.id,
        name: p.name,
        material: p.material,
        size: p.size,
        price: priceVal,
        priceDisplay: `₹${priceVal}`,
        unit: p.unit || 'each',
        life: p.life || '1day',
        img: p.img || '',
        blurb: p.blurb || '',
        category: p.category || 'all',
        inStock: p.inStock !== false,
      }
    })
  } catch (err) {
    console.error('[ProductService] Search failed:', err.message)
    return []
  }
}

export async function getProductById(productId) {
  try {
    const p = await Product.findOne({ id: productId }).lean()
    if (p) return p
    return SEED_CATALOG.find((x) => x.id === productId) || null
  } catch {
    return SEED_CATALOG.find((x) => x.id === productId) || null
  }
}

export default { searchProducts, getProductById }
