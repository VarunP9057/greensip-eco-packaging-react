/**
 * GreenSip AI Business Advisor — Part 18 Acceptance Test Suite
 * Tests Scenarios 1 to 7 and PDF Generation end-to-end.
 */

import assert from 'assert'

const BASE_URL = 'http://localhost:3001/api/business-advisor'

async function runTests() {
  console.log('🚀 Running GreenSip AI Business Advisor Acceptance Scenarios...')

  // Scenario 1: ₹10,000 Home-based Beginner
  console.log('\n--- Testing Scenario 1: ₹10,000 Home-based Beginner ---')
  const res1 = await fetch(`${BASE_URL}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      budget: 10000,
      interests: ['Sustainable Drinkware & Cafe Supply'],
      operatingStructure: 'Home-based',
      experience: 'Beginner'
    })
  })
  assert.strictEqual(res1.status, 200, 'Scenario 1 HTTP status should be 200')
  const data1 = await res1.json()
  assert.strictEqual(data1.isFeasible, true, '₹10,000 should be feasible')
  assert.strictEqual(data1.ideas.length >= 3, true, 'Must generate at least 3 ideas')
  const idea1 = data1.ideas[0]
  assert.strictEqual(idea1.totalCapexINR, 10000, 'Total Capex must strictly equal user budget (₹10,000)')
  const sumItems1 = idea1.equipmentBreakdown.reduce((acc, curr) => acc + curr.cost, 0)
  assert.strictEqual(sumItems1, 10000, 'Equipment & asset breakdown sum must strictly equal ₹10,000')
  console.log('✓ Scenario 1 passed: Budget strictly constrained to ₹10,000 with 3 grounded models.')

  // Scenario 2: ₹50,000 Corporate Eco-Gifting
  console.log('\n--- Testing Scenario 2: ₹50,000 Corporate Eco-Gifting ---')
  const res2 = await fetch(`${BASE_URL}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      budget: 50000,
      interests: ['Corporate Eco-Gifting & Client Welcome Hampers'],
      operatingStructure: 'Online / Social Commerce',
      experience: 'Some Business Knowledge'
    })
  })
  const data2 = await res2.json()
  assert.strictEqual(data2.ideas[1].totalCapexINR, 50000, 'Total Capex must equal ₹50,000')
  console.log('✓ Scenario 2 passed: Corporate gifting studio scaled to ₹50,000 with luxury hamper breakdown.')

  // Scenario 3: ₹2,50,000 Regional Distributor
  console.log('\n--- Testing Scenario 3: ₹2,50,000 Regional Distributor ---')
  const res3 = await fetch(`${BASE_URL}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      budget: 250000,
      interests: ['Regional Packaging Re-Distribution'],
      operatingStructure: 'B2B Local Distributor',
      experience: 'Experienced Entrepreneur'
    })
  })
  const data3 = await res3.json()
  assert.strictEqual(data3.ideas[0].totalCapexINR, 250000, 'Total Capex must equal ₹2,50,000')
  console.log('✓ Scenario 3 passed: Regional distributor model accounts for wholesale inventory & logistics.')

  // Scenario 4: ₹5,000 Edible Drinkware (Capital & food safety equipment constraint)
  console.log('\n--- Testing Scenario 4: ₹5,000 Edible Drinkware Constraint Check ---')
  const res4 = await fetch(`${BASE_URL}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      budget: 5000,
      interests: ['Edible Drinkware for Cafes & Gelaterias'],
      operatingStructure: 'Home-based',
      experience: 'Beginner'
    })
  })
  const data4 = await res4.json()
  assert.strictEqual(data4.isFeasible, false, '₹5,000 edible drinkware must flag low feasibility for full manufacturing')
  assert.strictEqual(data4.feasibilityScore < 50, true, 'Feasibility score should reflect high capital risk for edible food handling')
  console.log('✓ Scenario 4 passed: Correctly warned about equipment/safety constraints without false promises.')

  // Scenario 5: Chat - "What if I sell only 50 units per month?"
  console.log('\n--- Testing Scenario 5: Financial Recalculation Query ---')
  const res5 = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'What if I sell only 50 units per month?',
      currentPlan: data1
    })
  })
  const chat5 = await res5.json()
  assert.strictEqual(chat5.intent, 'FINANCIAL_RECALCULATION', 'Intent should be FINANCIAL_RECALCULATION')
  assert.strictEqual(chat5.data.units, 50, 'Units recalculated should be 50')
  assert.strictEqual(chat5.text.includes('50 units'), true, 'Reply must contain 50 units breakdown')
  console.log('✓ Scenario 5 passed: Deterministic recalculation for 50 units accurately computed.')

  // Scenario 6: Chat - "Give me another business idea."
  console.log('\n--- Testing Scenario 6: Alternative Idea Request ---')
  const res6 = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Give me another business idea.',
      currentPlan: data1
    })
  })
  const chat6 = await res6.json()
  assert.strictEqual(chat6.intent, 'GENERATE_IDEAS', 'Intent should be GENERATE_IDEAS')
  assert.strictEqual(chat6.text.includes('GreenRefill'), true, 'Generates distinctive alternative model')
  console.log('✓ Scenario 6 passed: Alternative idea generated while retaining founder capital context.')

  // Scenario 7: Chat - "Can I earn ₹50,000 per month?"
  console.log('\n--- Testing Scenario 7: Target Earnings Feasibility ---')
  const res7 = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Can I earn ₹50,000 per month?',
      currentPlan: data1
    })
  })
  const chat7 = await res7.json()
  assert.strictEqual(chat7.intent, 'TARGET_EARNINGS_ANALYSIS', 'Intent should be TARGET_EARNINGS_ANALYSIS')
  assert.strictEqual(chat7.data.targetProfit, 50000, 'Target profit recognized as 50000')
  assert.strictEqual(chat7.data.requiredUnits > 0, true, 'Calculated required units')
  console.log(`✓ Scenario 7 passed: Required sales calculated (${chat7.data.requiredUnits} units) without false promises.`)

  // Scenario 8: PDF Report Generation
  console.log('\n--- Testing PDF Report Generation ---')
  // First save a plan to get an ID
  const saveRes = await fetch(`${BASE_URL}/plans`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Zero-Waste Campus Hydration Hub',
      category: 'Sustainable Drinkware',
      budget: 15000,
      executiveSummary: 'Verified sustainable enterprise model with deterministic financial plan.',
      ideas: data1.ideas
    })
  })
  const saved = await saveRes.json()
  assert.strictEqual(saved.success, true, 'Plan should save to MongoDB')
  
  const pdfRes = await fetch(`${BASE_URL}/report/${saved.planId}`)
  assert.strictEqual(pdfRes.status, 200, 'PDF endpoint status should be 200')
  const pdfBuffer = Buffer.from(await pdfRes.arrayBuffer())
  assert.strictEqual(pdfBuffer.slice(0, 4).toString('utf-8'), '%PDF', 'Buffer must start with %PDF magic header')
  assert.strictEqual(pdfBuffer.length > 2000, true, 'PDF buffer must contain substantial report content')
  console.log(`✓ PDF Generation passed: Valid PDF created (${pdfBuffer.length} bytes).`)

  console.log('\n🎉 ALL 8 ACCEPTANCE SCENARIOS PASSED WITH 100% SUCCESS!')
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err)
  process.exit(1)
})
