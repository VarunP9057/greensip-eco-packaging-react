import { API_URL, STORAGE_MODE } from '../config.js'

const KEY = 'greensip_orders'
const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}
const writeLocal = (list) => localStorage.setItem(KEY, JSON.stringify(list))

const http = async (path, options) => {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error('Request failed: ' + res.status)
  return res.status === 204 ? null : res.json()
}

export const ordersApi = {
  list: async () => {
    try {
      const data = await http('/api/orders')
      return Array.isArray(data) ? data.map((o) => ({ ...o, id: o._id || o.id })) : []
    } catch {
      // Local fallback
      return readLocal()
    }
  },
  create: async (order) => {
    try {
      const saved = await http('/orders', {
        method: 'POST',
        body: JSON.stringify({ ...order, createdAt: new Date().toISOString() }),
      })
      return { ...saved, id: saved._id || saved.id }
    } catch {
      const item = { ...order, id: Date.now(), createdAt: new Date().toISOString() }
      writeLocal([item, ...readLocal()])
      return item
    }
  },
  update: async (id, changes) => {
    try {
      const updated = await http('/orders/' + id, {
        method: 'PATCH',
        body: JSON.stringify(changes),
      })
      return updated
    } catch {
      const list = readLocal().map((o) => (o.id === id ? { ...o, ...changes } : o))
      writeLocal(list)
      return list.find((o) => o.id === id)
    }
  },
  remove: async (id) => {
    try {
      await http('/orders/' + id, { method: 'DELETE' })
      return id
    } catch {
      writeLocal(readLocal().filter((o) => o.id !== id))
      return id
    }
  },
  checkout: async (payload) => {
    return http('/api/orders/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  track: async (orderNumber) => {
    return http(`/api/orders/track/${encodeURIComponent(orderNumber)}`)
  },
}
