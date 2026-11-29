// ---------- MongoDB store (database "greensip", collection "orders") ----------
// Needs MongoDB running locally, or set MONGO_URL (for example a MongoDB Atlas connection string).
import mongoose from 'mongoose'

const URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/greensip'
// strict: false lets every order field (logo, finish, unitPrice, total...) be saved without a fixed schema
const Order = mongoose.models.Order || mongoose.model('Order', new mongoose.Schema({}, { strict: false, collection: 'orders' }))
// Mongo's _id becomes the "id" the React app expects
const out = (d) => {
  if (!d) return null
  const { _id, __v, ...rest } = typeof d.toObject === 'function' ? d.toObject() : d
  return { id: String(_id), ...rest }
}

export default {
  async init() { await mongoose.connect(URL) },
  async list() { return (await Order.find().sort({ _id: -1 }).lean()).map(out) },
  async create(o) {
    const { id: _id, ...rest } = o
    return out(await Order.create({ ...rest, createdAt: rest.createdAt || new Date().toISOString() }))
  },
  async update(id, changes) {
    if (!mongoose.isValidObjectId(id)) return null
    const { id: _a, _id: _b, ...rest } = changes
    return out(await Order.findByIdAndUpdate(id, { $set: rest }, { new: true, lean: true }))
  },
  async remove(id) {
    if (!mongoose.isValidObjectId(id)) return false
    return !!(await Order.findByIdAndDelete(id))
  },
}
