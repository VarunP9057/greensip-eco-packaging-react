import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import path from 'path'
import { fileURLToPath } from 'url'
import apiRoutes from './routes/api.js'
import greenbotRoutes from './src/greenbot/routes/greenbot.routes.js'
import Product from './models/Product.js'
import Order from './models/Order.js'
import { SEED_CATALOG } from './data/seedCatalog.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/greensip'

const app = express()

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))

// MongoDB Connection
async function connectDB() {
  try {
    await mongoose.connect(MONGO_URL)
    console.log(`[GreenSip Server] Connected to MongoDB at ${MONGO_URL}`)

    // Seed products if collection is empty
    const count = await Product.countDocuments()
    if (count === 0) {
      console.log('[GreenSip Server] Seeding product catalog into MongoDB...')
      await Product.insertMany(SEED_CATALOG)
      console.log(`[GreenSip Server] Seeded ${SEED_CATALOG.length} products.`)
    } else {
      console.log(`[GreenSip Server] MongoDB contains ${count} catalog products.`)
    }
  } catch (err) {
    console.error('[GreenSip Server] MongoDB connection error:', err.message)
    console.log('[GreenSip Server] Server will run with resilient fallback mode.')
  }
}
await connectDB()

// Mount API routes
app.use('/api', apiRoutes)
app.use('/api/greenbot', greenbotRoutes)

// Compatibility routes for legacy /orders and /health
app.get('/health', (req, res) => res.json({
  ok: true,
  status: 'online',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  version: '2.0.0',
}))

app.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean()
    res.json(orders.map((o) => ({ ...o, id: String(o._id) })))
  } catch {
    res.json([])
  }
})

app.post('/orders', async (req, res) => {
  try {
    // If request has customer and shippingAddress, route through checkout logic
    if (req.body.customer && req.body.shippingAddress) {
      const response = await fetch(`http://localhost:${PORT}/api/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
      })
      const data = await response.json()
      return res.status(response.status).json(data)
    }

    // Otherwise create standard order
    const orderNumber = `GS-2026-${Math.floor(1000 + Math.random() * 9000)}`
    const order = new Order({
      orderNumber,
      customer: {
        name: req.body.customer || 'Guest Customer',
        email: req.body.email || 'guest@greensip.eco',
        phone: req.body.phone || '9999999999',
      },
      shippingAddress: {
        street: 'GreenSip Direct Order',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
      },
      items: [{
        productId: req.body.product || 'paper-bottle',
        name: req.body.item || 'Custom Paper Bottle',
        size: req.body.size || '500 ml',
        qty: Number(req.body.qty) || 1,
        unitPrice: Number(req.body.unitPrice) || 18,
        total: (Number(req.body.unitPrice) || 18) * (Number(req.body.qty) || 1),
        cap: req.body.cap || '',
        color: req.body.color || '',
        finish: req.body.finish || '',
        closure: req.body.closure || '',
        engraving: req.body.engraving || '',
        logo: req.body.logo || '',
        usage: req.body.usage || '',
      }],
      subtotal: Number(req.body.total) || 18,
      deliveryCharge: 0,
      totalAmount: Number(req.body.total) || 18,
      paymentMethod: 'COD',
      paymentStatus: 'Cash On Delivery',
      orderStatus: 'Order Placed',
    })
    const saved = await order.save()
    res.status(201).json({ ...saved.toObject(), id: String(saved._id) })
  } catch (err) {
    console.error('Error in /orders:', err)
    res.status(500).json({ error: 'Server error creating order' })
  }
})

// Serve static frontend build if present
const distPath = path.resolve(__dirname, '../dist')
app.use(express.static(distPath))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/health')) return next()
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next()
  })
})

app.listen(PORT, () => {
  console.log(`🌿 GreenSip API & Server running on http://localhost:${PORT}`)
})
