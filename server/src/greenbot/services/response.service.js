import { callLLM } from './llm.service.js'
import { SYSTEM_PROMPT } from '../prompts/system.prompt.js'
import { formatSources } from '../utils/responseFormatter.js'

/**
 * Response Service
 * Synthesizes grounded AI replies, handling greetings, search results, comparisons, and tools.
 */
export async function generateResponse({ userMessage, intentResult, ragContext, toolResult, conversationHistory }) {
  const intent = intentResult.intent

  // 1. GREETING INTENT — Warm, natural greeting. NEVER dump product cards!
  if (intent === 'GREETING') {
    const greetings = [
      "Hello! Welcome to GreenSip 🌿 I'm GreenBot, your sustainable drinkware guide. How can I help you today? You can ask me about our Scandinavian paper bottles, borosilicate glass, zero-waste edible cups, or how to customize your own bottle.",
      "Hey there! 🌿 Great to have you at GreenSip. How can I assist you today? Looking for eco-friendly bottles, order assistance, or sustainability tips?",
      "Hi! Welcome to GreenSip 🌿 I'm here to answer any questions about our circular products, materials, custom designs, or shipping policies.",
    ]
    const chosen = greetings[Math.floor(Math.random() * greetings.length)]
    return {
      reply: chosen,
      intent: 'GREETING',
      products: [], // Strictly empty for greeting
      sources: [],
      actions: [],
      comparison: null,
      suggestions: [
        'Show me all bottle collections',
        'Can I customize a glass bottle?',
        'Explain paper bottle materials',
        'What is your return policy?',
      ],
    }
  }

  // 2. ORDER_STATUS INTENT
  if (intent === 'ORDER_STATUS' && toolResult) {
    return {
      reply: toolResult.message,
      intent: 'ORDER_STATUS',
      products: [],
      sources: [{ title: 'Order Tracking System', url: '#/orders', pageType: 'general' }],
      actions: toolResult.found ? [{ label: `View Order ${toolResult.orderNumber}`, type: 'navigate', payload: { path: '/orders' } }] : [],
      comparison: null,
      suggestions: ['Check delivery policy', 'Contact customer care', 'Browse drinkware'],
    }
  }

  // 3. PRODUCT_COMPARISON INTENT
  if (intent === 'PRODUCT_COMPARISON' && toolResult) {
    return {
      reply: toolResult.summary,
      intent: 'PRODUCT_COMPARISON',
      products: toolResult.products || [],
      sources: formatSources(ragContext.retrievedDocs),
      actions: [],
      comparison: toolResult.comparisonTable || null,
      suggestions: ['Show glass carafes', 'Show paper bottles', 'Go to 3D Customizer'],
    }
  }

  // 4. NAVIGATION ACTIONS (Customization Studio, GreenScan AI, B2B Advisor)
  if (intent === 'CUSTOMIZATION') {
    return {
      reply: `You can customize bottles in real-time in our interactive 3D Bottle Studio! Choose custom Pantone tones (Warm Beige Kraft, Forest Green, Nordic Oak), select caps (bamboo, smoked walnut, satin seals), and upload your brand logo for precision laser engraving or embossed printing.`,
      intent: 'CUSTOMIZATION',
      products: [],
      sources: [{ title: 'AI Bottle Studio', url: '#/bottle-studio', pageType: 'customization' }],
      actions: [{ label: 'Launch 3D Bottle Studio →', type: 'navigate', payload: { path: '/bottle-studio' } }],
      comparison: null,
      suggestions: ['Can I customize a paper bottle?', 'What is the minimum custom order?', 'Show bottle caps'],
    }
  }

  if (intent === 'BOTTLE_SCANNER') {
    return {
      reply: `GreenScan AI™ allows you to upload or snap a photo of any bottle, takeaway cup, or shaker. It analyzes polymer toxicity, microplastic risk, and matches your exact GreenSip zero-plastic replacement.`,
      intent: 'BOTTLE_SCANNER',
      products: [],
      sources: [{ title: 'GreenScan AI™ Bottle Scanner', url: '#/greenscan', pageType: 'ai_tools' }],
      actions: [{ label: 'Launch GreenScan AI™ →', type: 'navigate', payload: { path: '/greenscan' } }],
      comparison: null,
      suggestions: ['How does polymer recognition work?', 'Suggest eco bottle under ₹500'],
    }
  }

  // 5. LLM Synthesis with Grounded RAG
  const promptContext = ragContext.contextSnippet
  let llmReply = null

  if (promptContext) {
    const messages = [
      { sender: 'user', text: `Context:\n${promptContext}\n\nUser Question:\n${userMessage}` },
    ]
    llmReply = await callLLM({
      systemPrompt: SYSTEM_PROMPT,
      messages,
      temperature: 0.2,
    })
  }

  // Fallback grounded answer if LLM not connected
  if (!llmReply) {
    if (intentResult.needsProductSearch && ragContext.productMatches?.length > 0) {
      llmReply = `Here are our recommended sustainable options matching your request:`
    } else if (ragContext.retrievedDocs?.length > 0) {
      llmReply = ragContext.retrievedDocs[0].content
    } else {
      llmReply = `I understand you are asking about "${userMessage}". While I cannot verify specific details for that query right now, our team is happy to assist at hello@greensip.eco. Feel free to explore our FAQ or browse our product collections!`
    }
  }

  const productsToReturn = (intentResult.needsProductSearch ? (ragContext.productMatches || []) : [])

  return {
    reply: llmReply,
    intent,
    products: productsToReturn,
    sources: formatSources(ragContext.retrievedDocs),
    actions: toolResult?.actions || [],
    comparison: null,
    suggestions: [
      'Show me all bottle collections',
      'Explain paper bottle materials',
      'What are your shipping policies?',
    ],
  }
}

export default { generateResponse }
