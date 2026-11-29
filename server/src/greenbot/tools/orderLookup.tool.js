import { lookupOrder } from '../services/order.service.js'

export async function executeOrderLookup(orderNumber) {
  const result = await lookupOrder(orderNumber)
  if (!result.found) {
    return {
      found: false,
      message: result.message,
    }
  }

  const message = `📦 **Order Status for ${result.orderNumber}:**
• **Status:** ${result.status}
• **Customer:** ${result.customerName}
• **Items:** ${result.itemsSummary}
• **Total:** ${result.totalAmount} (${result.paymentStatus})
• **Shipping:** ${result.deliveryMethod}
• **Tracking Update:** ${result.latestUpdate}`

  return {
    found: true,
    orderNumber: result.orderNumber,
    message,
    details: result,
  }
}

export default { executeOrderLookup }
