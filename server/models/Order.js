import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  material: { type: String, enum: ['paper', 'glass', 'edible', 'essential'], default: 'paper' },
  size: { type: String, required: true },
  qty: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  total: { type: Number, required: true },
  cap: { type: String, default: '' },
  color: { type: String, default: '' },
  finish: { type: String, default: '' },
  closure: { type: String, default: '' },
  engraving: { type: String, default: '' },
  logo: { type: String, default: '' },
  usage: { type: String, default: '' },
  packaging: { type: String, default: 'standard' },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
  },
  shippingAddress: {
    street: { type: String, required: true },
    apartment: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  deliveryCharge: { type: Number, required: true, default: 0 },
  deliveryMethod: { type: String, default: 'Standard Carbon-Neutral' },
  discount: { type: Number, default: 0 },
  discountCode: { type: String, default: '' },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['COD', 'UPI', 'CARD', 'NETBANKING'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Completed', 'Cash On Delivery'], default: 'Cash On Delivery' },
  orderStatus: {
    type: String,
    enum: ['Order Placed', 'Crafting & Quality Check', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Order Placed',
  },
  notes: { type: String, default: '' },
  trackingUpdates: [{
    status: { type: String, required: true },
    location: { type: String, default: 'GreenSip Eco Hub' },
    timestamp: { type: Date, default: Date.now },
    message: { type: String, default: '' },
  }],
}, { timestamps: true })

export default mongoose.models.Order || mongoose.model('Order', orderSchema)

