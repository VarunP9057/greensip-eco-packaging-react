import assert from 'assert'
import { searchProducts } from '../services/product.service.js'

async function runTests() {
  console.log('🧪 Running Product Search & Filter Tests...')

  // Test 1: Glass bottles only
  const glass = await searchProducts({ material: 'glass' })
  assert.ok(glass.length > 0, 'Should find glass products')
  assert.ok(glass.every((p) => p.material === 'glass'), 'All products must be glass')
  console.log(`  ✓ Found ${glass.length} glass products`)

  // Test 2: Paper bottles
  const paper = await searchProducts({ material: 'paper' })
  assert.ok(paper.length > 0, 'Should find paper products')
  assert.ok(paper.every((p) => p.material === 'paper'), 'All products must be paper')
  console.log(`  ✓ Found ${paper.length} paper products`)

  // Test 3: Products under ₹300
  const under300 = await searchProducts({ maxPrice: 300 })
  assert.ok(under300.length > 0, 'Should find products under ₹300')
  assert.ok(under300.every((p) => p.price <= 300), 'All products must be <= 300')
  console.log(`  ✓ Found ${under300.length} products under ₹300`)

  console.log('🎉 ALL PRODUCT SEARCH TESTS PASSED!')
  process.exit(0)
}

runTests().catch((err) => {
  console.error('Product Search Test Failed:', err)
  process.exit(1)
})
