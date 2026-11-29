import { searchProducts } from '../services/product.service.js'

export async function executeCartAction(filters = {}) {
  const products = await searchProducts(filters)
  const target = products[0] || null

  return {
    action: 'add_to_cart',
    targetProduct: target,
    actions: target ? [
      {
        label: `Add ${target.name} to Cart (${target.priceDisplay})`,
        type: 'cart',
        payload: {
          productId: target.id,
          name: target.name,
          material: target.material,
          size: target.size,
          price: target.price,
          qty: 1,
        },
      },
    ] : [],
  }
}

export default { executeCartAction }
