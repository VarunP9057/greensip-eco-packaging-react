/**
 * GreenSip AI Business Advisor — REST API Router
 * Endpoints for assessment, generation, MongoDB persistence, chat, financials, and PDF reports.
 */

import express from 'express'
import FounderAssessment from '../../../models/FounderAssessment.js'
import BusinessPlan from '../../../models/BusinessPlan.js'
import SavedBusinessPlan from '../../../models/SavedBusinessPlan.js'
import BusinessConversation from '../../../models/BusinessConversation.js'
import BusinessFeedback from '../../../models/BusinessFeedback.js'
import { generateAdvisorPlan, classifyBusinessAdvisorIntent } from './advisorGenerator.js'
import { processAdvisorChatMessage } from './advisorChat.js'

const router = express.Router()

// 1. Health
router.get('/health', (req, res) => {
  res.json({
    status: 'online',
    module: 'GreenSip AI Business Advisor Enterprise Platform',
    version: '2.0.0'
  })
})

// 2. Assessment Submission / Validation
router.post('/assessment', async (req, res) => {
  try {
    const assessment = new FounderAssessment(req.body || {})
    await assessment.save()
    res.status(201).json({ success: true, assessmentId: assessment._id, assessment })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// 3. Business Plan Generation
router.post('/generate', async (req, res) => {
  try {
    const planResult = await generateAdvisorPlan(req.body || {})
    res.json(planResult)
  } catch (err) {
    console.error('Advisor Generation error:', err)
    res.status(500).json({ error: 'Failed to synthesize business plan.' })
  }
})

// 4. List Saved Plans
router.get('/plans', async (req, res) => {
  try {
    const plans = await BusinessPlan.find().sort({ createdAt: -1 }).limit(30)
    // Also include legacy SavedBusinessPlan items for backward compatibility
    const legacy = await SavedBusinessPlan.find().sort({ createdAt: -1 }).limit(30)
    
    // Normalize format
    const allPlans = [
      ...plans.map((p) => p.toObject()),
      ...legacy.map((l) => ({
        _id: l._id,
        title: l.title,
        category: l.category,
        budget: l.budget,
        location: l.location,
        executiveSummary: l.executiveSummary,
        ideas: l.ideas,
        createdAt: l.createdAt
      }))
    ]
    res.json(allPlans)
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve business plans.' })
  }
})

// 5. Get Single Plan
router.get('/plans/:id', async (req, res) => {
  try {
    let plan = await BusinessPlan.findById(req.params.id)
    if (!plan) {
      plan = await SavedBusinessPlan.findById(req.params.id)
    }
    if (!plan) return res.status(404).json({ error: 'Business plan not found.' })
    res.json(plan)
  } catch (err) {
    res.status(500).json({ error: 'Error fetching plan.' })
  }
})

// 6. Save or Update Plan
router.post('/plans', async (req, res) => {
  try {
    const body = req.body || {}
    const plan = new BusinessPlan({
      title: body.title || (body.ideas && body.ideas[0]?.name) || 'Sustainable Business Plan',
      category: body.category || body.interests || 'Sustainable Drinkware',
      budget: Number(body.budget) || 15000,
      operatingStructure: body.operatingStructure || body.businessType || 'Home-based',
      location: body.location || 'India',
      executiveSummary: body.executiveSummary || 'Verified sustainable enterprise model.',
      ideas: body.ideas || [],
      userId: body.userId || 'guest-founder'
    })
    await plan.save()
    res.status(201).json({ success: true, planId: plan._id, plan })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.put('/plans/:id', async (req, res) => {
  try {
    const updated = await BusinessPlan.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!updated) return res.status(404).json({ error: 'Plan not found.' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.delete('/plans/:id', async (req, res) => {
  try {
    await BusinessPlan.findByIdAndDelete(req.params.id)
    await SavedBusinessPlan.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Plan deleted.' })
  } catch (err) {
    res.status(500).json({ error: 'Error deleting plan.' })
  }
})

// 7. Deterministic Financial Calculator
router.post('/financial/calculate', async (req, res) => {
  try {
    const { budget, wholesaleCost, sellingPrice, category, structure } = req.body || {}
    const numBudget = Number(budget) || 15000
    const numWholesale = Number(wholesaleCost) || 18
    const numSelling = Number(sellingPrice) || 40

    // Forward to Python financial engine
    const response = await fetch('http://127.0.0.1:8000/api/business-advisor/financial-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        budget: numBudget,
        category: category || 'Sustainable Drinkware',
        structure: structure || 'Home-based',
        wholesale_unit_cost: numWholesale,
        suggested_retail_price: numSelling
      })
    })

    if (response.ok) {
      const data = await response.json()
      return res.json(data)
    }
    
    // Resilient fallback
    const unitContribution = numSelling - numWholesale
    const fixedCosts = Math.round(numBudget * 0.15)
    const breakEven = Math.ceil(fixedCosts / unitContribution)
    res.json({
      unit_economics: {
        selling_price: numSelling,
        wholesale_cogs: numWholesale,
        contribution_margin_per_unit: unitContribution,
        gross_margin_pct: Math.round((unitContribution / numSelling) * 100)
      },
      break_even: {
        break_even_units: breakEven,
        break_even_revenue: breakEven * numSelling
      }
    })
  } catch (err) {
    res.status(500).json({ error: 'Financial engine error.' })
  }
})

// 8. Business Opportunity Comparison
router.post('/compare', (req, res) => {
  const { opportunities = [] } = req.body || {}
  const comparison = opportunities.map((opp) => {
    const name = opp.title || opp.name || 'Concept'
    const budget = opp.totalCapexINR || 15000
    const margin = opp.unitEconomics?.grossMarginPercentage || '50%'
    const breakEven = opp.unitEconomics?.breakEvenUnitSales || '40 units'
    const profit = opp.unitEconomics?.estimatedMonthlyNetProfit || '₹3,500'

    return {
      name,
      investmentRequired: `₹${budget.toLocaleString('en-IN')}`,
      grossMargin: margin,
      breakEvenMonthly: breakEven,
      projectedMonthlyReturn: profit,
      scalabilityTier: budget > 50000 ? 'High (Wholesale & Corporate)' : 'Agile (Micro-Stall & D2C)'
    }
  })
  res.json({ comparison })
})

// 9. Interactive AI Business Advisor Chat
router.post('/chat', async (req, res) => {
  try {
    const { message, conversationHistory = [], currentPlan = {}, planId } = req.body || {}
    const answer = await processAdvisorChatMessage({ message, conversationHistory, currentPlan })

    // Optional MongoDB persistence of chat
    if (planId) {
      let conv = await BusinessConversation.findOne({ planId })
      if (!conv) {
        conv = new BusinessConversation({ planId, messages: [] })
      }
      conv.messages.push({
        id: `msg-${Date.now()}-u`,
        sender: 'user',
        text: message,
        intent: 'USER_QUERY'
      })
      conv.messages.push({
        id: `msg-${Date.now()}-a`,
        sender: 'advisor',
        text: answer.text,
        intent: answer.intent,
        data: answer.data
      })
      await conv.save()
    }

    res.json(answer)
  } catch (err) {
    console.error('Advisor Chat Error:', err)
    res.status(500).json({ error: 'Error processing advisor query.' })
  }
})

// 10. PDF Report Download
router.get('/report/:planId', async (req, res) => {
  try {
    let plan = await BusinessPlan.findById(req.params.planId)
    if (!plan) {
      plan = await SavedBusinessPlan.findById(req.params.planId)
    }

    if (!plan) {
      return res.status(404).json({ error: 'Business plan not found.' })
    }

    const planObj = plan.toObject()
    const pyRes = await fetch('http://127.0.0.1:8000/api/business-advisor/generate-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(planObj)
    })

    if (!pyRes.ok) {
      return res.status(500).json({ error: 'Failed to generate PDF via engine.' })
    }

    const pdfBuffer = await pyRes.arrayBuffer()
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${plan.title.replace(/[^a-zA-Z0-9]/g, '_')}_Plan.pdf"`)
    res.send(Buffer.from(pdfBuffer))
  } catch (err) {
    console.error('PDF Report error:', err)
    res.status(500).json({ error: 'Error creating PDF report.' })
  }
})

// 11. Feedback
router.post('/feedback', async (req, res) => {
  try {
    const feedback = new BusinessFeedback(req.body || {})
    await feedback.save()
    res.json({ success: true, message: 'Thank you for your feedback!' })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

export default router
