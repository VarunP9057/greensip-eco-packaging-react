import assert from 'assert'
import { getOrCreateConversation, saveMessage, getRecentMessages } from '../services/conversation.service.js'

async function runTests() {
  console.log('🧪 Running Conversation Service Tests...')

  const testId = `test-conv-${Date.now()}`
  const conv = await getOrCreateConversation(testId)
  assert.ok(conv, 'Should create or fetch conversation')
  assert.strictEqual(conv.conversationId, testId)
  console.log('  ✓ Conversation session created.')

  await saveMessage({
    conversationId: testId,
    sender: 'user',
    text: 'Hello test message',
  })

  await saveMessage({
    conversationId: testId,
    sender: 'bot',
    text: 'Hello back test',
  })

  const history = await getRecentMessages(testId, 10)
  assert.ok(history.length >= 2, 'Should load at least 2 messages')
  console.log(`  ✓ Saved and retrieved ${history.length} messages in conversation.`)

  console.log('🎉 ALL CONVERSATION TESTS PASSED!')
  process.exit(0)
}

runTests().catch((err) => {
  console.error('Conversation Test Failed:', err)
  process.exit(1)
})
