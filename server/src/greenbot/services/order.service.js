import mongoose from 'mongoose'
import Order from '../../../models/Order.js'

/**
 * Order Service for GreenBot
 * Securely queries order status by orderNumber.
 */
export async function lookupOrder(orderNumber) {
  if (!orderNumber) {
    return {
      found: false,
      message: 'Please provide a valid GreenSip order number (e.g., GS-2026-1001) to look up tracking details.',
    }
  }

  const cleanNum = orderNumber.trim().toUpperCase()

  try {
    let order = null
    if (mongoose.connection.readyState === 1) {
      order = await Order.findOne({
        orderNumber: { $regex: new RegExp(`^${cleanNum}$`, 'i') },
      }).lean()
    }

    if (!order) {
      return {
        found: false,
        message: `I could not find an order matching "${cleanNum}". Please verify your order ID or check your confirmation email.`,
      }
    }

    const itemsSummary = (order.items || [])
      .map((item) => `${item.qty}x ${item.name} (${item.size || 'std'})`)
      .join(', ')

    const latestUpdate = order.trackingUpdates?.length
      ? order.trackingUpdates[order.trackingUpdates.length - 1]
      : null

    return {
      found: true,
      orderNumber: order.orderNumber,
      status: order.orderStatus || 'Order Placed',
      customerName: order.customer?.name || 'Customer',
      itemCount: order.items?.length || 0,
      itemsSummary,
      totalAmount: `₹${order.totalAmount || order.subtotal || 0}`,
      paymentStatus: order.paymentStatus || 'Pending',
      deliveryMethod: order.deliveryMethod || 'Standard Carbon-Neutral',
      estimatedDelivery: '3 to 5 business days',
      latestUpdate: latestUpdate ? `${latestUpdate.status} at ${latestUpdate.location}` : 'Order processed at GreenSip Eco Hub',
      trackingUrl: `#/orders`,
    }
  } catch (err) {
    console.error('[OrderService] Lookup failed:', err.message)
    return {
      found: false,
      message: 'Temporary error looking up your order. Please try again or visit our Order Tracking page.',
    }
  }
}

export default { lookupOrder }
