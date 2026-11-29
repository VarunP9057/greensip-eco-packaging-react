import { API_URL } from '../config.js'

async function request(path, options = {}) {
  const url = `${API_URL}${path}`
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  const res = await fetch(url, { ...options, headers })
  if (!res.ok) {
    let errMessage = `HTTP error ${res.status}`
    try {
      const errData = await res.json()
      if (errData?.error) errMessage = errData.error
    } catch {
      // ignore
    }
    throw new Error(errMessage)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  // Products
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/products${q ? `?${q}` : ''}`)
  },
  getProduct: (id) => request(`/api/products/${id}`),

  // Orders & Checkout
  checkout: (payload) => request('/api/orders/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  getOrders: (email) => request(`/api/orders${email ? `?email=${encodeURIComponent(email)}` : ''}`),
  getOrder: (idOrNumber) => request(`/api/orders/${idOrNumber}`),
  trackOrder: (orderNumber) => request(`/api/orders/track/${encodeURIComponent(orderNumber)}`),

  // Custom Bottle Designs
  saveCustomDesign: (design) => request('/api/custom-designs', {
    method: 'POST',
    body: JSON.stringify(design),
  }),
  getCustomDesigns: (email) => request(`/api/custom-designs${email ? `?email=${encodeURIComponent(email)}` : ''}`),
  getCustomDesign: (id) => request(`/api/custom-designs/${id}`),

  // Saved Business Plans
  saveBusinessPlan: (plan) => request('/api/business-plans', {
    method: 'POST',
    body: JSON.stringify(plan),
  }),
  getBusinessPlans: () => request('/api/business-plans'),
  getBusinessPlan: (id) => request(`/api/business-plans/${id}`),

  // Sustainability Reports
  saveSustainabilityReport: (report) => request('/api/sustainability-reports', {
    method: 'POST',
    body: JSON.stringify(report),
  }),
  getSustainabilityReport: (id) => request(`/api/sustainability-reports/${id}`),

  // AI Suite
  generateBusinessPlan: (inputs) => request('/api/ai/business-advisor', {
    method: 'POST',
    body: JSON.stringify(inputs),
  }),
  generateBottleConcept: (inputs) => request('/api/ai/bottle-design', {
    method: 'POST',
    body: JSON.stringify(inputs),
  }),
  askGreenBot: (message, conversationHistory = []) => request('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, conversationHistory }),
  }),
  calculateEcoImpact: (inputs) => request('/api/ai/eco-advisor', {
    method: 'POST',
    body: JSON.stringify(inputs),
  }),
  scanBottle: (payload) => request('/api/greenscan/upload', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  greenscanUpload: (payload) => request('/api/greenscan/upload', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  generateArtwork: (payload) => request('/api/ai/generate-artwork', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  compareMaterials: (payload) => request('/api/ai/compare-materials', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  // Green Business Advisor Platform v2.0
  advisorGenerate: (inputs) => request('/api/business-advisor/generate', {
    method: 'POST',
    body: JSON.stringify(inputs),
  }),
  advisorSavePlan: (plan) => request('/api/business-advisor/plans', {
    method: 'POST',
    body: JSON.stringify(plan),
  }),
  advisorGetPlans: () => request('/api/business-advisor/plans'),
  advisorGetPlan: (id) => request(`/api/business-advisor/plans/${id}`),
  advisorDeletePlan: (id) => request(`/api/business-advisor/plans/${id}`, { method: 'DELETE' }),
  advisorCalculateFinancials: (inputs) => request('/api/business-advisor/financial/calculate', {
    method: 'POST',
    body: JSON.stringify(inputs),
  }),
  advisorCompare: (payload) => request('/api/business-advisor/compare', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  advisorChat: (payload) => request('/api/business-advisor/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  advisorFeedback: (payload) => request('/api/business-advisor/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
}

