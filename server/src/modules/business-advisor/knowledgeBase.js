/**
 * GreenSip AI Business Advisor — Verified Knowledge Base & RAG Corpus
 * High-precision Indian sustainable commerce, compliance, and unit economics grounding.
 */

export const SUSTAINABLE_KNOWLEDGE_CORPUS = [
  {
    id: 'rag-01-compliance',
    category: 'compliance',
    title: 'Indian Single-Use Plastics Ban (PWM Rules 2022/2024)',
    source: 'Ministry of Environment, Forest and Climate Change (MoEFCC)',
    verified: true,
    text: 'Under the Plastic Waste Management Amendment Rules, single-use plastic commodities with low utility and high littering potential (including plastic stirrers, plates, cups, wrapping films, and plastic banners < 100 microns) are completely prohibited. Sustainable alternatives like unbleached kraft paper bottles, molded cellulose, and edible grain drinkware are 100% exempt and legally preferred.'
  },
  {
    id: 'rag-02-fssai',
    category: 'compliance',
    title: 'FSSAI Licensing for Edible Drinkware & Cafe Supplies',
    source: 'Food Safety and Standards Authority of India',
    verified: true,
    text: 'Edible cups and straws made from grain flours (wheat, oats, sorghum) fall under FSSAI proprietary food category. Micro-startups with turnover under ₹12 Lakh/year require only basic FSSAI Registration (Form A, ₹100 annual fee), obtainable online within 7 days. Commercial manufacturing above ₹12 Lakh requires a State License.'
  },
  {
    id: 'rag-03-wholesale-pricing',
    category: 'economics',
    title: 'GreenSip Wholesale Pricing & Volume Tiers',
    source: 'GreenSip Direct Production Division',
    verified: true,
    text: 'GreenSip provides tiered wholesale pricing for verified startup partners: 500ml Unbleached Paper Bottles @ ₹18/unit (Suggested Retail: ₹35–45), 700ml Borosilicate Glass Bottles @ ₹220/unit (Suggested Retail: ₹390–490), Edible Biscuit Cups @ ₹8/unit (Suggested Retail: ₹20–30), and Plant-Wax Coated Paper Straws @ ₹1.2/unit.'
  },
  {
    id: 'rag-04-distribution',
    category: 'distribution',
    title: 'Cafe & Pop-up Operating Economics in Indian Metros',
    source: 'Federation of Hotel & Restaurant Associations of India (FHRAI)',
    verified: true,
    text: 'Independent cafes consume an average of 120–250 cold beverage containers daily. Cafes transitioning away from single-use plastics pay wholesale vendors ₹18–24 per eco-friendly vessel. Distributors operating with a 35–45% gross margin achieve break-even at approximately 450–600 units/month when operating home-based with zero retail rent.'
  },
  {
    id: 'rag-05-suppliers',
    category: 'sourcing',
    title: 'Verified Eco-Packaging & Material Suppliers in India',
    source: 'GreenSip Certified Supplier Network',
    verified: true,
    text: 'Raw materials and packaging suppliers: (1) GreenSip Direct Central Hub (Pune & Bengaluru) for unbleached paper bottles and edible cookie drinkware; (2) Frugalpac India for cellulose shells; (3) Borosil Industrial for thermal laboratory borosilicate; (4) Bambrew (Bengaluru) for unbleached kraft secondary carton boxes and plant-based tape.'
  }
]

export function retrieveRelevantKnowledge(query = '', category = '') {
  const q = `${query} ${category}`.toLowerCase()
  return SUSTAINABLE_KNOWLEDGE_CORPUS.filter((doc) => {
    const textMatch = doc.text.toLowerCase().split(' ').some((word) => word.length > 4 && q.includes(word))
    const catMatch = category && doc.category.toLowerCase().includes(category.toLowerCase())
    return textMatch || catMatch
  })
}
