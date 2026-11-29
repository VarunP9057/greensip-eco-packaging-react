import { searchProducts } from '../services/product.service.js'

export async function executeProductSearch(filters = {}) {
  const products = await searchProducts(filters)
  return {
    products,
    count: products.length,
    filters,
  }
}

export default { executeProductSearch }
