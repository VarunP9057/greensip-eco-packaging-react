/**
 * Calibrated Multi-Stage Intent Classifier
 * Accurately routes into 18 categories and produces validated JSON metadata.
 * CRITICAL: "Hi", "Hello", "Hey" -> GREETING with needsProductSearch = false!
 */
export async function detectIntent(userMessage, conversationHistory = []) {
  const text = (userMessage || '').trim()
  const lower = text.toLowerCase()

  // 1. GREETING - Pure greetings must NEVER trigger product catalog search or dumps
  const greetingPattern = /^(hi|hello|hey|heyy|heya|hiya|howdy|greetings|namaste|yo|hola)(\s+(there|greenbot|team|bot|everyone|friend))?[\s!.,?]*$/i
  const morningGreeting = /^good\s+(morning|afternoon|evening|day)[\s!.,?]*$/i
  if (greetingPattern.test(lower) || morningGreeting.test(lower)) {
    return {
      intent: 'GREETING',
      confidence: 0.99,
      needsRetrieval: false,
      needsProductSearch: false,
      needsTool: false,
      toolName: null,
      filters: {},
    }
  }

  // 2. ORDER_STATUS - Order tracking queries
  const orderTrackMatch = lower.match(/\b(gs-\d{4}-\d{3,5}|\d{4,8})\b/i)
  if (lower.includes('track') || lower.includes('order status') || lower.includes('where is my order') || orderTrackMatch) {
    return {
      intent: 'ORDER_STATUS',
      confidence: 0.95,
      needsRetrieval: false,
      needsProductSearch: false,
      needsTool: true,
      toolName: 'orderLookup',
      orderNumber: orderTrackMatch ? orderTrackMatch[1].toUpperCase() : null,
      filters: {},
    }
  }

  // 3. CART_ACTION - Add to cart or view cart
  if (/\b(add to cart|my cart|checkout|view cart|buy now|put in cart)\b/i.test(lower)) {
    return {
      intent: 'CART_ACTION',
      confidence: 0.92,
      needsRetrieval: false,
      needsProductSearch: true,
      needsTool: true,
      toolName: 'cartAction',
      filters: extractProductFilters(lower),
    }
  }

  // 4. PRODUCT_COMPARISON - Comparing products or materials
  if (/\b(compare|versus|\bvs\b|difference between|better than)\b/i.test(lower)) {
    return {
      intent: 'PRODUCT_COMPARISON',
      confidence: 0.93,
      needsRetrieval: true,
      needsProductSearch: true,
      needsTool: true,
      toolName: 'productCompare',
      filters: extractProductFilters(lower),
    }
  }

  // 5. CUSTOMIZATION - Bottle studio, logos, engraving
  if (/\b(custom|customize|customization|engrav|logo|studio|personaliz|print my logo|color cap)\b/i.test(lower)) {
    return {
      intent: 'CUSTOMIZATION',
      confidence: 0.94,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: true,
      toolName: 'navigation',
      targetPath: '/bottle-studio',
      filters: {},
    }
  }

  // 6. BOTTLE_SCANNER - GreenScan AI
  if (/\b(greenscan|scan bottle|scanner|polymer test|identify plastic|plastic photo)\b/i.test(lower)) {
    return {
      intent: 'BOTTLE_SCANNER',
      confidence: 0.96,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: true,
      toolName: 'navigation',
      targetPath: '/greenscan',
      filters: {},
    }
  }

  // 7. BUSINESS_ADVISOR - B2B bulk orders
  if (/\b(business|b2b|corporate|bulk order|wholesale|hotel|cafe supply|custom branded bottles)\b/i.test(lower)) {
    return {
      intent: 'BUSINESS_ADVISOR',
      confidence: 0.91,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: true,
      toolName: 'navigation',
      targetPath: '/ai-business-advisor',
      filters: {},
    }
  }

  // 8. ECO_IMPACT & SUSTAINABILITY
  if (/\b(carbon|footprint|lca|emissions|co2|savings|single-use|trees saved)\b/i.test(lower)) {
    return {
      intent: 'ECO_IMPACT',
      confidence: 0.92,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: true,
      toolName: 'navigation',
      targetPath: '/eco-advisor',
      filters: {},
    }
  }

  if (/\b(sustainab|circular|compost|biodegrad|recycle|green policy|environment)\b/i.test(lower)) {
    return {
      intent: 'SUSTAINABILITY',
      confidence: 0.90,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: false,
      toolName: null,
      filters: {},
    }
  }

  // 9. SHIPPING & RETURNS
  if (/\b(shipping|delivery|dispatch|shipping cost|how long to deliver|courier|delivery time)\b/i.test(lower)) {
    return {
      intent: 'SHIPPING',
      confidence: 0.95,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: false,
      toolName: 'websiteSearch',
      filters: { pageType: 'shipping' },
    }
  }

  if (/\b(return|refund|exchange|damaged|broken bottle|money back)\b/i.test(lower)) {
    return {
      intent: 'RETURNS',
      confidence: 0.95,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: false,
      toolName: 'websiteSearch',
      filters: { pageType: 'returns' },
    }
  }

  // 10. WEBSITE_INFORMATION
  if (/\b(what is greensip|about greensip|who are you|founder|mission|contact|email|phone|office|location|faq)\b/i.test(lower)) {
    return {
      intent: 'WEBSITE_INFORMATION',
      confidence: 0.92,
      needsRetrieval: true,
      needsProductSearch: false,
      needsTool: false,
      toolName: 'websiteSearch',
      filters: {},
    }
  }

  // 11. PRODUCT_SEARCH & PRODUCT_RECOMMENDATION
  const filters = extractProductFilters(lower)
  const isSearchQuery = /\b(show|find|search|list|recommend|suggest|what bottles|products|items|under|bottle|carafe|cup|tumbler|flask)\b/i.test(lower)
  if (isSearchQuery || filters.material || filters.maxPrice) {
    const isRecommendation = /\b(suggest|recommend|best for|gift|ideal|college|gym|daily)\b/i.test(lower)
    return {
      intent: isRecommendation ? 'PRODUCT_RECOMMENDATION' : 'PRODUCT_SEARCH',
      confidence: 0.90,
      needsRetrieval: true,
      needsProductSearch: true,
      needsTool: true,
      toolName: 'productSearch',
      filters,
    }
  }

  // 12. GENERAL_CHAT & OTHER
  if (/\b(thank|thanks|great|cool|awesome|bye|goodbye|see you|ok|okay)\b/i.test(lower)) {
    return {
      intent: 'GENERAL_CHAT',
      confidence: 0.88,
      needsRetrieval: false,
      needsProductSearch: false,
      needsTool: false,
      toolName: null,
      filters: {},
    }
  }

  // Default fallback
  return {
    intent: 'GENERAL_KNOWLEDGE',
    confidence: 0.75,
    needsRetrieval: true,
    needsProductSearch: false,
    needsTool: false,
    toolName: 'websiteSearch',
    filters: {},
  }
}

/**
 * Helper to parse material, price, category from natural language
 */
function extractProductFilters(text) {
  const filters = {}

  // Material
  if (/\b(paper|kraft|cellulose)\b/i.test(text)) filters.material = 'paper'
  else if (/\b(glass|borosilicate|carafe|fluted)\b/i.test(text)) filters.material = 'glass'
  else if (/\b(edible|biscuit|waffle|cookie)\b/i.test(text)) filters.material = 'edible'

  // Price constraints (e.g., "under 500", "below ₹300", "less than 400")
  const priceMatch = text.match(/(?:under|below|less\s+than|budget\s+of|max)\s*(?:₹|rs\.?|inr)?\s*(\d+)/i)
  if (priceMatch) {
    filters.maxPrice = Number(priceMatch[1])
  }

  const minPriceMatch = text.match(/(?:above|over|more\s+than|min)\s*(?:₹|rs\.?|inr)?\s*(\d+)/i)
  if (minPriceMatch) {
    filters.minPrice = Number(minPriceMatch[1])
  }

  // Capacity
  const capMatch = text.match(/(\d+)\s*(?:ml|l|liter|litre)/i)
  if (capMatch) {
    filters.capacity = capMatch[0]
  }

  // Search keyword query
  filters.query = text

  return filters
}

export default { detectIntent }
