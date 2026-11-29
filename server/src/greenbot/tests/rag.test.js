import assert from 'assert'
import { retrieveRelevantDocs } from '../services/retrieval.service.js'

async function runTests() {
  console.log('🧪 Running RAG Retrieval Tests...')

  // Test 1: About GreenSip
  const about = await retrieveRelevantDocs('What is GreenSip and who founded it?')
  assert.ok(about.length > 0, 'Should retrieve docs for About')
  assert.ok(about[0].title.toLowerCase().includes('about') || about[0].content.includes('GreenSip'), 'Top result should mention GreenSip')
  console.log(`  ✓ Retrieved top doc: "${about[0].title}" (score: ${about[0].score?.toFixed(3)})`)

  // Test 2: Return policy
  const returns = await retrieveRelevantDocs('How do I return a damaged bottle?')
  assert.ok(returns.length > 0)
  assert.ok(returns.some((d) => d.content.toLowerCase().includes('return') || d.title.toLowerCase().includes('return')))
  console.log(`  ✓ Retrieved return policy: "${returns[0].title}"`)

  // Test 3: Customization
  const custom = await retrieveRelevantDocs('Can I print my custom company logo on paper bottles?')
  assert.ok(custom.length > 0)
  console.log(`  ✓ Retrieved customization info: "${custom[0].title}"`)

  console.log('🎉 ALL RAG RETRIEVAL TESTS PASSED!')
  process.exit(0)
}

runTests().catch((err) => {
  console.error('RAG Test Failed:', err)
  process.exit(1)
})
