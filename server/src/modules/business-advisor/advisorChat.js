/**
 * GreenSip AI Business Advisor — Interactive Follow-up Chat Engine
 * Grounded in the founder's plan and deterministic financial recalculations.
 */

import { classifyBusinessAdvisorIntent } from './advisorGenerator.js'

export async function processAdvisorChatMessage({ message = '', conversationHistory = [], currentPlan = {} }) {
  const query = (message || '').trim()
  const intent = classifyBusinessAdvisorIntent(query)
  const budget = currentPlan.budget || currentPlan.investmentBudget || 15000
  const activeIdea = (currentPlan.ideas && currentPlan.ideas[0]) || {}
  const unitContribution = activeIdea.unitEconomics?.contributionMargin || 22
  const wholesaleCost = Number(activeIdea.unitEconomics?.wholesaleUnitCost?.replace(/[^0-9.]/g, '')) || 18
  const retailPrice = Number(activeIdea.unitEconomics?.suggestedRetailPrice?.replace(/[^0-9.]/g, '')) || 40

  let replyText = ''
  let calculatedData = null

  // 1. "Can I earn ₹50,000 per month?" or earnings goal
  const earnMatch = query.match(/earn\s*(?:₹|rs\.?)?\s*(\d+[\d,]*)/i)
  if (earnMatch) {
    const targetProfit = parseInt(earnMatch[1].replace(/,/g, ''), 10)
    const fixedCosts = Math.round(budget * 0.15)
    const requiredUnits = Math.ceil((targetProfit + fixedCosts) / unitContribution)
    const requiredRevenue = requiredUnits * retailPrice

    calculatedData = { targetProfit, requiredUnits, requiredRevenue }

    replyText = `🎯 **Target Earnings Feasibility: ₹${targetProfit.toLocaleString('en-IN')}/month**\n\n` +
      `To net ₹${targetProfit.toLocaleString('en-IN')} with your unit contribution margin of ₹${unitContribution}:\n\n` +
      `• **Required Monthly Volume:** **${requiredUnits.toLocaleString('en-IN')} units**\n` +
      `• **Required Monthly Sales Revenue:** ₹${requiredRevenue.toLocaleString('en-IN')}\n` +
      `• **Daily Sales Pace:** Approximately ${Math.ceil(requiredUnits / 26)} units per operating day (assuming 26 days/month).\n\n` +
      `💡 *Strategic Recommendation:* To hit this volume without opening multiple stalls, pitch weekly bulk subscriptions to 3–5 corporate office cafeterias or high-volume gyms.`

    return { text: replyText, intent: 'TARGET_EARNINGS_ANALYSIS', data: calculatedData }
  }

  // 2. "What if I sell X units per month?" or "What if I sell only 50 units?"
  const unitMatch = query.match(/(\d+)\s*units?/i)
  if (unitMatch || intent === 'PROFITABILITY_ANALYSIS' || intent === 'FOLLOW_UP_QUESTION' && query.includes('sell')) {
    const units = unitMatch ? parseInt(unitMatch[1], 10) : 100
    const grossRevenue = units * retailPrice
    const cogs = units * wholesaleCost
    const fixedCosts = Math.round(budget * 0.15)
    const netProfit = (units * unitContribution) - fixedCosts

    calculatedData = {
      units,
      grossRevenue,
      cogs,
      fixedCosts,
      netProfit,
      isProfitable: netProfit > 0
    }

    replyText = `📊 **Recalculated Financial Projection for ${units} units/month:**\n\n` +
      `• **Gross Monthly Revenue:** ₹${grossRevenue.toLocaleString('en-IN')}\n` +
      `• **Direct Wholesale COGS:** ₹${cogs.toLocaleString('en-IN')}\n` +
      `• **Estimated Monthly Fixed Costs:** ₹${fixedCosts.toLocaleString('en-IN')}\n` +
      `• **Net Monthly Operating Profit:** **₹${netProfit.toLocaleString('en-IN')}** ` +
      `(${netProfit > 0 ? 'Profitable' : 'Below Break-Even'})\n\n` +
      `*Formula: (${units} units × ₹${unitContribution} contribution) - ₹${fixedCosts} fixed overhead.*`
    
    return { text: replyText, intent: 'FINANCIAL_RECALCULATION', data: calculatedData }
  }

  // 3. "Can I start with ₹5,000?" or budget reduction
  if (/(\b5[,.]?000\b|reduce|lower\s*cost|less\s*money)/i.test(query)) {
    replyText = `💡 **How to Launch with ₹5,000 (Micro-Startup Strategy):**\n\n` +
      `1. **Focus 100% on Single High-Turnover SKU:** Avoid stocking multiple bottle sizes. Procure only the 500ml paper bottle (200 units @ ₹18 = ₹3,600).\n` +
      `2. **Zero-Rent Sales Channels:** Partner on consignment with 2 local organic cafes or launch a mobile weekend stall at community farmers' markets.\n` +
      `3. **Free Digital Marketing:** Utilize Instagram Reels showcasing thermal drop-tests and WhatsApp Business catalogs rather than paid ads.\n` +
      `4. **Retain Emergency Cushion:** Keep the remaining ₹1,400 as delivery float and re-investment capital.`

    return { text: replyText, intent: 'BUDGET_OPTIMIZATION', data: null }
  }

  // 4. "Give me another business idea"
  if (intent === 'GENERATE_IDEAS') {
    replyText = `✨ **Alternative Low-Capex Sustainable Business Model:**\n\n` +
      `**"GreenRefill Subscription Club"**\n` +
      `• **Concept:** Supply local gyms and yoga studios with personalized etched borosilicate glass bottles, then offer weekly cold-brew kombucha or electrolyte refills.\n` +
      `• **Startup Investment:** ₹${Math.min(budget, 18000).toLocaleString('en-IN')}\n` +
      `• **Gross Margin:** 58% on refills\n` +
      `• **Why it fits:** Predictable recurring monthly cash flow with zero physical shopfront rent.`

    return { text: replyText, intent: 'GENERATE_IDEAS', data: null }
  }

  // 5. "What are my biggest risks?"
  if (intent === 'COMPETITOR_ANALYSIS' || /risks?/i.test(query)) {
    replyText = `⚠️ **Key Enterprise Risks & Mitigation Strategies:**\n\n` +
      `1. **Inventory Cashflow Lock-in:** Ordering too much slow-moving stock before validating demand.\n` +
      `   *Mitigation:* Order small tester batches (50–100 units) from GreenSip before committing to pallets.\n` +
      `2. **Cafe Client Invoicing Delays:** Cafes often operate on 30-day credit cycles.\n` +
      `   *Mitigation:* Require 50% advance payment on initial consignments or offer a 5% discount for immediate UPI settlement.\n` +
      `3. **Regulatory Compliance:** Selling edible drinkware requires basic FSSAI registration.\n` +
      `   *Mitigation:* File Form A online for ₹100; basic registration is instant for micro-businesses under ₹12L turnover.`

    return { text: replyText, intent: 'RISK_ANALYSIS', data: null }
  }

  // Default contextual advice
  replyText = `🌿 **GreenSip Business Advisory:**\n\n` +
    `For your **${activeIdea.title || 'Sustainable Enterprise'}** plan with an allocated capital of **₹${budget.toLocaleString('en-IN')}**, ` +
    `your break-even benchmark is **${activeIdea.unitEconomics?.breakEvenUnitSales || '45 units/month'}**.\n\n` +
    `You can ask me to recalculate profits for different monthly sales numbers, provide a local cafe pitch script, or break down the 30-day launch roadmap step-by-step!`

  return { text: replyText, intent: 'GENERAL_ADVICE', data: null }
}
