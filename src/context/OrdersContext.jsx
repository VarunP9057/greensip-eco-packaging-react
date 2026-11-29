import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ordersApi } from '../api/ordersApi.js'
import { priceOrder } from '../data/orderPrice.js'

const OrdersContext = createContext(null)
export const useOrders = () => useContext(OrdersContext)

const CART_KEY = 'greensip_cart_v2'

export function OrdersProvider({ children }) {
  // Cart items in active session
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || []
    } catch {
      return []
    }
  })

  // Historical completed orders retrieved from MongoDB
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')

  const notify = useCallback((message) => {
    setToast(message)
    setTimeout(() => setToast(''), 2600)
  }, [])

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch (e) {
      console.error('Error saving cart:', e)
    }
  }, [cart])

  // Load orders history from backend
  const refreshOrders = useCallback(async (email) => {
    try {
      setLoading(true)
      const list = await ordersApi.list()
      setOrders(list)
    } catch {
      console.warn('Could not load orders from server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  // Add Item to Cart
  const addToCart = (item) => {
    const priced = priceOrder(item)
    const cartItem = {
      ...item,
      id: item.id || `cart-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      unitPrice: item.unitPrice || priced.unitPrice,
      total: item.total || (item.unitPrice || priced.unitPrice) * (Number(item.qty) || 1),
      qty: Math.max(1, Number(item.qty) || 1),
    }

    setCart((prev) => {
      // Check if identical item already exists (same product, size, finish, cap, engraving)
      const existingIdx = prev.findIndex(
        (c) =>
          c.productId === cartItem.productId &&
          c.name === cartItem.name &&
          c.size === cartItem.size &&
          (c.cap || '') === (cartItem.cap || '') &&
          (c.color || '') === (cartItem.color || '') &&
          (c.finish || '') === (cartItem.finish || '') &&
          (c.closure || '') === (cartItem.closure || '') &&
          (c.engraving || '') === (cartItem.engraving || '')
      )

      if (existingIdx >= 0) {
        const next = [...prev]
        const mergedQty = next[existingIdx].qty + cartItem.qty
        next[existingIdx] = {
          ...next[existingIdx],
          qty: mergedQty,
          total: next[existingIdx].unitPrice * mergedQty,
        }
        return next
      }
      return [cartItem, ...prev]
    })

    notify(`Added "${cartItem.item || cartItem.name}" to cart`)
    return cartItem
  }

  // Update Cart Item
  const updateCartItem = (id, changes) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const updated = { ...item, ...changes }
        const priced = priceOrder(updated)
        const unit = updated.unitPrice || priced.unitPrice
        const qty = Math.max(1, Number(updated.qty) || 1)
        return {
          ...updated,
          qty,
          unitPrice: unit,
          total: unit * qty,
        }
      })
    )
    notify('Cart updated')
  }

  // Remove from Cart
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
    notify('Item removed from cart')
  }

  // Clear Cart
  const clearCart = () => {
    setCart([])
  }

  // Cart Metrics
  const cartCount = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0)
  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.total || 0), 0)

  // Place Order (Checkout)
  const placeOrder = async ({ customer, shippingAddress, deliveryMethod, discountCode, paymentMethod, notes }) => {
    try {
      const payload = {
        customer,
        shippingAddress,
        deliveryMethod,
        discountCode,
        paymentMethod,
        notes,
        items: cart.map((c) => ({
          productId: c.productId || c.product || (c.item ? c.item.toLowerCase().replace(/\s+/g, '-') : 'paper-bottle'),
          name: c.item || c.name,
          material: c.product || c.material || 'paper',
          size: c.size,
          qty: c.qty,
          cap: c.cap,
          color: c.color,
          finish: c.finish,
          closure: c.closure,
          engraving: c.engraving,
          logo: c.logo,
          usage: c.usage,
          packaging: c.packaging,
        })),
      }

      const res = await ordersApi.checkout(payload)
      if (res && res.success) {
        clearCart()
        notify(`Order #${res.orderNumber} placed successfully!`)
        await refreshOrders()
        return res
      }
      throw new Error(res?.error || 'Order placement failed')
    } catch (err) {
      notify(`Checkout error: ${err.message}`)
      throw err
    }
  }

  // Backward compatibility methods for existing components:
  // legacy: addOrder adds to cart
  const addOrder = async (order) => {
    const c = addToCart({
      productId: order.product || 'paper-bottle',
      item: order.item,
      name: order.item,
      ...order,
    })
    return c
  }

  const updateOrder = async (id, changes) => {
    updateCartItem(id, changes)
  }

  const deleteOrder = async (id) => {
    removeFromCart(id)
  }

  return (
    <OrdersContext.Provider
      value={{
        // Modern Cart
        cart,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        placeOrder,
        // Orders history
        orders,
        refreshOrders,
        loading,
        notify,
        // Legacy compat
        addOrder,
        updateOrder,
        deleteOrder,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          🌿 {toast}
        </div>
      )}
    </OrdersContext.Provider>
  )
}
