import assert from 'assert'
import { detectIntent } from '../services/intent.service.js'
import { buildRAGContext } from '../services/rag.service.js'
import { generateResponse } from '../services/response.service.js'

async function runTests() {
  console.log('🧪 Running End-to-End Chat Flow Tests...')

  // Step 1: User says "Hi" -> Expect greeting with 0 products
  const greetingIntent = await detectIntent('Hi')
  const greetingRag = await buildRAGContext('Hi', greetingIntent)
  const greetingReply = await generateResponse({
    userMessage: 'Hi',
    intentResult: greetingIntent,
    ragContext: greetingRag,
  })

  assert.strictEqual(greetingReply.intent, 'GREETING')
  assert.strictEqual(greetingReply.products.length, 0, 'GREETING MUST HAVE 0 PRODUCTS!')
  assert.ok(greetingReply.reply.includes('GreenSip'), 'Greeting should welcome user to GreenSip')
  console.log('  ✓ Greeting flow: natural text response, exactly 0 product cards returned.')

  // Step 2: User asks for glass bottles
  const glassIntent = await detectIntent('Show me glass bottles under ₹500')
  const glassRag = await buildRAGContext('Show me glass bottles under ₹500', glassIntent)
  const glassReply = await generateResponse({
    userMessage: 'Show me glass bottles under ₹500',
    intentResult: glassIntent,
    ragContext: glassRag,
  })

  assert.ok(glassReply.products.length > 0, 'Should return product cards for glass search')
  console.log(`  ✓ Product search flow: returned ${glassReply.products.length} glass products.`)

  console.log('🎉 ALL CHAT FLOW TESTS PASSED!')
  process.exit(0)
}

runTests().catch((err) => {
  console.error('Chat Test Failed:', err)
  process.exit(1)
})
