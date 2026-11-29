import assert from 'assert'
import { detectIntent } from '../services/intent.service.js'

async function runTests() {
  console.log('🧪 Running GreenBot Intent Classification Tests...')

  // Test 1: "Hi" MUST be GREETING with NO product search!
  const hi = await detectIntent('Hi')
  assert.strictEqual(hi.intent, 'GREETING', 'Should classify "Hi" as GREETING')
  assert.strictEqual(hi.needsProductSearch, false, 'Greeting must NEVER trigger product search')
  assert.strictEqual(hi.needsRetrieval, false, 'Greeting does not need document retrieval')
  console.log('  ✓ "Hi" -> GREETING (needsProductSearch: false, needsRetrieval: false)')

  // Test 2: "Hello"
  const hello = await detectIntent('Hello there!')
  assert.strictEqual(hello.intent, 'GREETING')
  assert.strictEqual(hello.needsProductSearch, false)
  console.log('  ✓ "Hello there!" -> GREETING')

  // Test 3: "Show me glass bottles under ₹500"
  const glass = await detectIntent('Show me glass bottles under ₹500')
  assert.strictEqual(glass.intent, 'PRODUCT_SEARCH')
  assert.strictEqual(glass.needsProductSearch, true)
  assert.strictEqual(glass.filters.material, 'glass')
  assert.strictEqual(glass.filters.maxPrice, 500)
  console.log('  ✓ "Show me glass bottles under ₹500" -> PRODUCT_SEARCH (material: glass, maxPrice: 500)')

  // Test 4: "Where can I customize a bottle?"
  const custom = await detectIntent('Where can I customize a bottle with my logo?')
  assert.strictEqual(custom.intent, 'CUSTOMIZATION')
  assert.strictEqual(custom.toolName, 'navigation')
  assert.strictEqual(custom.targetPath, '/bottle-studio')
  console.log('  ✓ "Where can I customize a bottle?" -> CUSTOMIZATION (/bottle-studio)')

  // Test 5: "Track my order GS-2026-1001"
  const track = await detectIntent('Track my order GS-2026-1001')
  assert.strictEqual(track.intent, 'ORDER_STATUS')
  assert.strictEqual(track.orderNumber, 'GS-2026-1001')
  console.log('  ✓ "Track my order GS-2026-1001" -> ORDER_STATUS (orderNumber: GS-2026-1001)')

  // Test 6: "Compare paper vs glass"
  const comp = await detectIntent('Compare paper bottle vs borosilicate glass')
  assert.strictEqual(comp.intent, 'PRODUCT_COMPARISON')
  assert.strictEqual(comp.needsProductSearch, true)
  console.log('  ✓ "Compare paper vs glass" -> PRODUCT_COMPARISON')

  // Test 7: "What is your return policy?"
  const ret = await detectIntent('What is your return policy?')
  assert.strictEqual(ret.intent, 'RETURNS')
  console.log('  ✓ "What is your return policy?" -> RETURNS')

  console.log('🎉 ALL INTENT TESTS PASSED!')
}

runTests().catch((err) => {
  console.error('Intent Test Failed:', err)
  process.exit(1)
})
