import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import Order from '../models/Order.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
import Product from '../models/Product.js'
import CustomBottleDesign from '../models/CustomBottleDesign.js'
import SavedBusinessPlan from '../models/SavedBusinessPlan.js'
import SustainabilityReport from '../models/SustainabilityReport.js'
import { SEED_CATALOG } from '../data/seedCatalog.js'
import { validateAndPriceOrder } from '../services/pricingService.js'
import {
  generateBusinessPlan,
  generateBottleDesignConcept,
  processGreenBotMessage,
  calculateEcoImpact,
  scanBottleAndRecommend,
  generateBottleArtwork,
  compareMaterials,
} from '../services/aiService.js'
import businessAdvisorRouter from '../src/modules/business-advisor/routes.js'

const router = express.Router()

// Mount Business Advisor Modular Routes
router.use('/business-advisor', businessAdvisorRouter)

// Helper for generating order numbers: GS-2026-XXXX
function generateOrderNumber() {
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `GS-2026-${rand}`
}

/**
 * ------------------------------------------------------------------------
 * PRODUCTS API
 * ------------------------------------------------------------------------
 */
router.get('/products', async (req, res) => {
  try {
    const { material, category, life, search } = req.query
    let query = {}
    if (material && material !== 'all') query.material = material
    if (category && category !== 'all') query.category = category
    if (life && life !== 'all') query.life = life

    // Try MongoDB first, fallback to in-memory seed
    let products = await Product.find(query).lean().catch(() => [])
    if (!products || products.length === 0) {
      products = SEED_CATALOG.filter((p) => {
        if (material && material !== 'all' && p.material !== material) return false
        if (category && category !== 'all' && p.category !== category) return false
        if (life && life !== 'all' && p.life !== life) return false
        return true
      })
    }

    if (search) {
      const q = search.toLowerCase()
      products = products.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.blurb.toLowerCase().includes(q) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
      )
    }

    res.json(products)
  } catch (err) {
    console.error('Error fetching products:', err)
    res.status(500).json({ error: 'Failed to fetch products' })
  }
})

router.get('/products/:id', async (req, res) => {
  try {
    const item = await Product.findOne({ id: req.params.id }).lean().catch(() => null)
    if (item) return res.json(item)

    const fallback = SEED_CATALOG.find((p) => p.id === req.params.id)
    if (fallback) return res.json(fallback)

    res.status(404).json({ error: 'Product not found' })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' })
  }
})

/**
 * ------------------------------------------------------------------------
 * ORDERS & CHECKOUT API (Server-Verified Pricing & MongoDB Persistence)
 * ------------------------------------------------------------------------
 */
router.post('/orders/checkout', async (req, res) => {
  try {
    const { customer, shippingAddress, items, deliveryMethod, discountCode, paymentMethod, notes } = req.body

    // 1. Validate customer & address
    if (!customer?.name || !customer?.email || !customer?.phone) {
      return res.status(400).json({ error: 'Customer name, email and phone number are required.' })
    }
    if (!shippingAddress?.street || !shippingAddress?.city || !shippingAddress?.state || !shippingAddress?.postalCode) {
      return res.status(400).json({ error: 'Complete street, city, state and postal code are required.' })
    }

    // 2. Validate and price order strictly on server
    const priced = validateAndPriceOrder({ items, deliveryMethod, discountCode })

    // 3. Generate unique order number
    const orderNumber = generateOrderNumber()

    // 4. Create Order document in MongoDB
    const newOrder = new Order({
      orderNumber,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim(),
      },
      shippingAddress: {
        street: shippingAddress.street.trim(),
        apartment: (shippingAddress.apartment || '').trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country || 'India',
      },
      items: priced.items,
      subtotal: priced.subtotal,
      deliveryCharge: priced.deliveryCharge,
      deliveryMethod: priced.deliveryMethod,
      discount: priced.discount,
      discountCode: priced.discountCode,
      totalAmount: priced.totalAmount,
      paymentMethod: paymentMethod || 'COD',
      paymentStatus: paymentMethod === 'COD' ? 'Cash On Delivery' : 'Completed',
      orderStatus: 'Order Placed',
      notes: notes || '',
      trackingUpdates: [
        {
          status: 'Order Placed',
          location: 'GreenSip Eco Hub, Bengaluru',
          timestamp: new Date(),
          message: 'Order confirmed and verified. Preparing unbleached plastic-free packaging.',
        },
      ],
    })

    const saved = await newOrder.save()
    console.log(`[Order Placed] Order #${saved.orderNumber} successfully written to MongoDB for ${saved.customer.name}`)

    res.status(201).json({
      success: true,
      order: saved,
      orderNumber: saved.orderNumber,
      totalAmount: saved.totalAmount,
    })
  } catch (err) {
    console.error('Checkout error:', err)
    res.status(400).json({ error: err.message || 'Checkout failed to process.' })
  }
})

// List orders (supports email filter or returns all sorted by newest)
router.get('/orders', async (req, res) => {
  try {
    const { email } = req.query
    const query = email ? { 'customer.email': String(email).trim().toLowerCase() } : {}
    const orders = await Order.find(query).sort({ createdAt: -1 }).lean()
    res.json(orders)
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve orders.' })
  }
})

// Get order by Mongo ID or orderNumber
router.get('/orders/:idOrNumber', async (req, res) => {
  try {
    const id = req.params.idOrNumber
    let order = await Order.findOne({ orderNumber: id }).lean()
    if (!order && id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(id).lean()
    }
    if (!order) return res.status(404).json({ error: 'Order not found.' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ error: 'Failed to find order.' })
  }
})

// Track order by order number
router.get('/orders/track/:orderNumber', async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() }).lean()
    if (!order) return res.status(404).json({ error: 'No order found with that tracking reference.' })
    res.json({
      orderNumber: order.orderNumber,
      status: order.orderStatus,
      customer: order.customer.name,
      createdAt: order.createdAt,
      itemsCount: order.items.length,
      totalAmount: order.totalAmount,
      trackingUpdates: order.trackingUpdates,
    })
  } catch (err) {
    res.status(500).json({ error: 'Tracking service error.' })
  }
})

/**
 * ------------------------------------------------------------------------
 * CUSTOM BOTTLE DESIGNS API
 * ------------------------------------------------------------------------
 */
router.post('/custom-designs', async (req, res) => {
  try {
    const design = new CustomBottleDesign(req.body)
    const saved = await design.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ error: 'Failed to save bottle design.' })
  }
})

router.get('/custom-designs', async (req, res) => {
  try {
    const { email } = req.query
    const query = email ? { creatorEmail: email } : {}
    const designs = await CustomBottleDesign.find(query).sort({ createdAt: -1 }).limit(20).lean()
    res.json(designs)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch designs.' })
  }
})

router.get('/custom-designs/:id', async (req, res) => {
  try {
    const design = await CustomBottleDesign.findById(req.params.id).lean()
    if (!design) return res.status(404).json({ error: 'Design not found' })
    res.json(design)
  } catch (err) {
    res.status(500).json({ error: 'Error fetching design' })
  }
})

/**
 * ------------------------------------------------------------------------
 * SAVED BUSINESS PLANS API
 * ------------------------------------------------------------------------
 */
router.post('/business-plans', async (req, res) => {
  try {
    const plan = new SavedBusinessPlan(req.body)
    const saved = await plan.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ error: 'Failed to save business plan.' })
  }
})

router.get('/business-plans', async (req, res) => {
  try {
    const plans = await SavedBusinessPlan.find().sort({ createdAt: -1 }).limit(20).lean()
    res.json(plans)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch business plans.' })
  }
})

router.get('/business-plans/:id', async (req, res) => {
  try {
    const plan = await SavedBusinessPlan.findById(req.params.id).lean()
    if (!plan) return res.status(404).json({ error: 'Business plan not found' })
    res.json(plan)
  } catch (err) {
    res.status(500).json({ error: 'Error fetching plan' })
  }
})

/**
 * ------------------------------------------------------------------------
 * SUSTAINABILITY REPORTS API
 * ------------------------------------------------------------------------
 */
router.post('/sustainability-reports', async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      reportId: `ECO-${Date.now().toString(36).toUpperCase()}`,
    }
    const report = new SustainabilityReport(reportData)
    const saved = await report.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ error: 'Failed to save sustainability report.' })
  }
})

router.get('/sustainability-reports/:id', async (req, res) => {
  try {
    const report = await SustainabilityReport.findOne({
      $or: [{ reportId: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }],
    }).lean()
    if (!report) return res.status(404).json({ error: 'Report not found' })
    res.json(report)
  } catch (err) {
    res.status(500).json({ error: 'Error fetching report' })
  }
})

/**
 * ------------------------------------------------------------------------
 * FOUR AI SUITE ENDPOINTS
 * ------------------------------------------------------------------------
 */

// AI Feature 1: Green Business Advisor
router.post('/ai/business-advisor', async (req, res) => {
  try {
    const plan = await generateBusinessPlan(req.body || {})
    res.json(plan)
  } catch (err) {
    console.error('AI Business Advisor error:', err)
    res.status(500).json({ error: 'Failed to generate business ideas.' })
  }
})

// AI Feature 2: Bottle Customization Studio Concept Generator
router.post('/ai/bottle-design', async (req, res) => {
  try {
    const concept = await generateBottleDesignConcept(req.body || {})
    res.json(concept)
  } catch (err) {
    console.error('AI Bottle Design error:', err)
    res.status(500).json({ error: 'Failed to generate design concept.' })
  }
})

// AI Feature 3: GreenBot Conversational Shopping Assistant (Grounded)
router.post('/ai/chat', async (req, res) => {
  try {
    const result = await processGreenBotMessage(req.body || {})
    res.json(result)
  } catch (err) {
    console.error('GreenBot AI error:', err)
    res.status(500).json({ error: 'GreenBot encountered an error.' })
  }
})

// AI Feature 4: Sustainability & Eco-Impact Advisor
router.post('/ai/eco-advisor', async (req, res) => {
  try {
    const report = calculateEcoImpact(req.body || {})
    res.json(report)
  } catch (err) {
    console.error('Eco Advisor error:', err)
    res.status(500).json({ error: 'Failed to calculate eco impact.' })
  }
})

// Material Comparison LCA Engine
router.post('/ai/compare-materials', async (req, res) => {
  try {
    const comparison = compareMaterials(req.body || {})
    res.json(comparison)
  } catch (err) {
    console.error('Material comparison error:', err)
    res.status(500).json({ error: 'Failed to compare materials.' })
  }
})

// AI Custom Artwork & Logo Generator (DALL-E 3 / Vector procedural)
router.post('/ai/generate-artwork', async (req, res) => {
  try {
    const { prompt, theme } = req.body || {}
    const artwork = await generateBottleArtwork({ prompt, theme })
    res.json(artwork)
  } catch (err) {
    console.error('Artwork generator error:', err)
    res.status(500).json({ error: 'Failed to generate bottle artwork.' })
  }
})

// AI Feature 5: GreenScan AI Bottle & Circular Matcher
// Handles POST /api/greenscan/upload and POST /api/ai/scan-bottle
const handleScanUpload = async (req, res) => {
  try {
    const { image, bottleType, customNotes, estimatedVolume } = req.body || {}

    // Validation: if image string is passed, verify size and format
    if (image && typeof image === 'string') {
      if (image.length > 10 * 1024 * 1024) {
        return res.status(400).json({ error: 'Image file too large. Please upload an image under 10 MB.' })
      }
    }

    // 1. Try FastAPI Computer Vision Microservice (Port 8000)
    try {
      let imageBuffer
      if (image && typeof image === 'string' && image.includes('base64,')) {
        imageBuffer = Buffer.from(image.split('base64,')[1], 'base64')
      } else {
        const placeholderPath = path.resolve(__dirname, '../data/placeholder_bottle.jpg')
        if (fs.existsSync(placeholderPath)) {
          imageBuffer = fs.readFileSync(placeholderPath)
        } else {
          imageBuffer = Buffer.alloc(100)
        }
      }

      const formData = new FormData()
      const blob = new Blob([imageBuffer], { type: 'image/jpeg' })
      formData.append('file', blob, 'container.jpg')
      formData.append('bottle_type', bottleType || '')
      formData.append('custom_hint', customNotes || '')

      const fastRes = await fetch('http://127.0.0.1:8000/api/greenscan/analyze', {
        method: 'POST',
        body: formData,
      })

      if (fastRes.ok) {
        const fastData = await fastRes.json()
        return res.json(fastData)
      }
    } catch (fastErr) {
      console.warn('[GreenScan Proxy] FastAPI unreachable, using resilient fallback:', fastErr.message)
    }

    // 2. Resilient fallback to deterministic aiService
    const result = await scanBottleAndRecommend({ image, bottleType, customNotes, estimatedVolume })
    res.json(result)
  } catch (err) {
    console.error('GreenScan error:', err)
    res.status(500).json({ error: 'Failed to scan and match bottle.' })
  }
}

router.post('/greenscan/upload', handleScanUpload)
router.post('/greenscan/analyze', handleScanUpload)
router.post('/ai/scan-bottle', handleScanUpload)

export default router

