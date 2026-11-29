import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useOrders } from '../context/OrdersContext.jsx'
import { LeafLogo, ShieldIcon, CheckIcon, ArrowIcon } from '../components/Icons.jsx'
import { formatINR } from '../data/pricing.js'

const BUDGET_PRESETS = [
  { label: '₹5,000', value: 5000, desc: 'Micro-startup / Pre-order' },
  { label: '₹10,000', value: 10000, desc: 'Small startup stall' },
  { label: '₹25,000', value: 25000, desc: 'Home-based venture' },
  { label: '₹50,000', value: 50000, desc: 'D2C / Boutique studio' },
  { label: '₹1,00,000', value: 100000, desc: 'Growing small business' },
  { label: '₹2,50,000', value: 250000, desc: 'Regional distributor' },
  { label: '₹5,00,000', value: 500000, desc: 'Established enterprise' },
]

const CATEGORY_OPTIONS = [
  { id: 'Sustainable Drinkware & Cafe Supply', icon: '🍶', desc: 'Paper and glass bottles supplied to cafes' },
  { id: 'Zero-Waste College Events & Pop-ups', icon: '🎪', desc: 'Hydration kiosks for fests and marathons' },
  { id: 'Corporate Eco-Gifting & Client Welcome Hampers', icon: '🎁', desc: 'Custom laser-engraved sets for firms' },
  { id: 'Edible Drinkware for Cafes & Gelaterias', icon: '🍪', desc: 'Baked biscuit cups and edible spoons' },
  { id: 'Regional Packaging Re-Distribution', icon: '🚚', desc: 'Wholesale pallet fulfillment to retail stores' },
  { id: 'Sustainable Food Packaging', icon: '📦', desc: 'Molded cellulose and biodegradable takeaway boxes' },
  { id: 'Reusable Household Products', icon: '🏡', desc: 'Zero-waste lifestyle home essentials' },
  { id: 'Eco-Friendly Personal Care', icon: '🌿', desc: 'Plastic-free bamboo and plant-based grooming' },
  { id: 'Sustainable Stationery', icon: '📝', desc: 'Plantable seed-paper notebooks and seed pens' },
]

const OPERATING_STRUCTURES = [
  { id: 'Home-based', title: 'Home-based', desc: 'Low overhead, micro-inventory stored at residence' },
  { id: 'Online / Social Commerce', title: 'Online / Social Commerce', desc: 'Instagram, WhatsApp Business, and Shopify storefront' },
  { id: 'B2B Local Distributor', title: 'B2B Local Distributor', desc: 'Supply independent cafes, gyms, and hotels on wholesale terms' },
  { id: 'Event Pop-Up Kiosk', title: 'Event Pop-Up Kiosk', desc: 'Mobile weekend setup for flea markets, colleges, and sports events' },
  { id: 'Small Retail Shop', title: 'Small Retail Shop', desc: 'Brick-and-mortar storefront or kiosk in high-footfall mall' },
  { id: 'Hybrid Online + Offline', title: 'Hybrid Online + Offline', desc: 'Combined direct online fulfillment and local event presence' },
]

const OPERATIONAL_MODELS = [
  'Online / Direct-to-Consumer',
  'Local Wholesale / Cafe Supply',
  'Event Catering & Corporate Gifting',
  'Marketplace Selling',
  'Subscription Model',
  'Hybrid Model',
]

const EXPERIENCE_LEVELS = [
  { id: 'Complete Beginner', label: 'Complete Beginner', desc: 'First time starting any commercial venture' },
  { id: 'Some Business Knowledge', label: 'Some Business Knowledge', desc: 'Familiar with digital marketing or sales concepts' },
  { id: 'Have Operated a Small Business', label: 'Have Operated a Small Business', desc: 'Previously managed inventory, clients, and cash flow' },
  { id: 'Experienced Entrepreneur', label: 'Experienced Entrepreneur', desc: 'Proven track record of launching and scaling ventures' },
  { id: 'Existing Business Owner', label: 'Existing Business Owner', desc: 'Looking to add sustainable product lines to an active enterprise' },
]

export default function AiBusinessAdvisor() {
  const { notify } = useOrders()

  // Multi-step Wizard State (Steps 1 to 7)
  const [step, setStep] = useState(1)
  const [budget, setBudget] = useState(25000)
  const [customBudgetInput, setCustomBudgetInput] = useState('')
  const [isCustomBudget, setIsCustomBudget] = useState(false)
  const [selectedInterests, setSelectedInterests] = useState(['Sustainable Drinkware & Cafe Supply'])
  const [operatingStructure, setOperatingStructure] = useState('Home-based')
  const [location, setLocation] = useState({
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    locality: 'Bandra / Andheri',
    targetCustomer: 'Eco-conscious cafes, corporate HRs, and urban college students',
  })
  const [operationalModel, setOperationalModel] = useState('Local Wholesale / Cafe Supply')
  const [experienceLevel, setExperienceLevel] = useState('Some Business Knowledge')
  const [additionalDetails, setAdditionalDetails] = useState({
    hoursPerDay: 4,
    teamSize: 1,
    riskTolerance: 'Moderate',
    launchTimeframe: '30 Days',
    skills: 'Social media sales & client pitching',
  })

  // Results State
  const [loading, setLoading] = useState(false)
  const [planResult, setPlanResult] = useState(null)
  const [selectedIdeaIdx, setSelectedIdeaIdx] = useState(0)
  const [showComparison, setShowComparison] = useState(false)
  const [savingPlan, setSavingPlan] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [savedPlansList, setSavedPlansList] = useState([])
  const [showSavedModal, setShowSavedModal] = useState(false)

  // Interactive Pricing Simulator State
  const [simSellingPrice, setSimSellingPrice] = useState(42)
  const [simMonthlyUnits, setSimMonthlyUnits] = useState(120)

  // Interactive AI Business Adviser Chat State
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatScrollRef = useRef(null)

  // Load saved plans on mount
  useEffect(() => {
    loadSavedPlans()
  }, [])

  const loadSavedPlans = async () => {
    try {
      const data = await api.advisorGetPlans()
      if (Array.isArray(data)) setSavedPlansList(data)
    } catch {
      // Non-blocking
    }
  }

  // Handle budget preset vs custom
  const handleSelectPresetBudget = (val) => {
    setBudget(val)
    setIsCustomBudget(false)
    setCustomBudgetInput('')
  }

  const handleCustomBudgetChange = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    setCustomBudgetInput(raw)
    const num = Number(raw)
    if (num > 0) {
      setBudget(num)
      setIsCustomBudget(true)
    }
  }

  // Category selection toggle
  const toggleInterest = (catId) => {
    if (selectedInterests.includes(catId)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter((id) => id !== catId))
      }
    } else {
      setSelectedInterests([...selectedInterests, catId])
    }
  }

  // Generate Plan Handler
  const handleGenerate = async () => {
    setLoading(true)
    setPlanResult(null)
    setSavedSuccess(false)
    setShowComparison(false)

    try {
      const payload = {
        budget: Number(budget),
        interests: selectedInterests,
        operatingStructure,
        location,
        operationalModel,
        experience: experienceLevel,
        additionalDetails,
      }

      const data = await api.advisorGenerate(payload)
      setPlanResult(data)
      setSelectedIdeaIdx(0)

      if (data?.ideas?.[0]) {
        const first = data.ideas[0]
        const wholesale = Number(first.unitEconomics?.wholesaleUnitCost?.replace(/[^0-9.]/g, '')) || 18
        const retail = Number(first.unitEconomics?.suggestedRetailPrice?.replace(/[^0-9.]/g, '')) || 42
        setSimSellingPrice(retail)
        setSimMonthlyUnits(Math.max(50, Math.round(budget / (wholesale * 1.5))))
      }

      // Initialize chat with welcome
      setChatMessages([
        {
          id: 'msg-welcome',
          sender: 'advisor',
          text: `Hello! I am your **GreenSip AI Business Adviser**. I have synthesized 3 sustainable models for your **₹${Number(budget).toLocaleString('en-IN')}** investment capital. You can ask me to recalculate profits for different sales volumes, explain local cafe sales strategies, or evaluate expansion roadmaps!`,
        },
      ])
    } catch (err) {
      notify('Failed to generate business plan. Please check inputs and try again.')
    } finally {
      setLoading(false)
    }
  }

  // Save Plan to MongoDB
  const handleSaveToMongo = async () => {
    if (!planResult) return
    setSavingPlan(true)
    try {
      const activeIdea = planResult.ideas[selectedIdeaIdx] || planResult.ideas[0]
      await api.advisorSavePlan({
        title: activeIdea.name,
        category: selectedInterests.join(', '),
        budget: Number(budget),
        operatingStructure,
        location: `${location.city}, ${location.state}`,
        executiveSummary: planResult.executiveSummary,
        ideas: planResult.ideas,
      })
      setSavedSuccess(true)
      notify('Business plan successfully saved to MongoDB Cloud!')
      loadSavedPlans()
    } catch {
      notify('Failed to save plan to database.')
    } finally {
      setSavingPlan(false)
    }
  }

  // Download PDF Report
  const handleDownloadPDF = async () => {
    if (!planResult) return
    try {
      notify('Generating professional PDF business plan...')
      const activeIdea = planResult.ideas[selectedIdeaIdx] || planResult.ideas[0]
      const response = await fetch('http://127.0.0.1:8000/api/business-advisor/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeIdea.name,
          executiveSummary: planResult.executiveSummary,
          budget: Number(budget),
          category: selectedInterests.join(', '),
          businessType: operatingStructure,
          location: `${location.city}, ${location.state}`,
          ideas: planResult.ideas,
        }),
      })

      if (!response.ok) throw new Error('PDF service returned error')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `GreenSip_Business_Plan_${activeIdea.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      notify('PDF downloaded successfully!')
    } catch (err) {
      // Print fallback
      window.print()
    }
  }

  // Interactive AI Business Chat send message
  const handleSendChatMessage = async (e) => {
    if (e) e.preventDefault()
    const text = chatInput.trim()
    if (!text || chatLoading) return

    const userMsg = { id: `user-${Date.now()}`, sender: 'user', text }
    setChatMessages((prev) => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)

    try {
      const activeIdea = planResult?.ideas?.[selectedIdeaIdx] || {}
      const res = await api.advisorChat({
        message: text,
        currentPlan: {
          budget: Number(budget),
          ideas: [activeIdea],
        },
      })
      setChatMessages((prev) => [
        ...prev,
        {
          id: `adv-${Date.now()}`,
          sender: 'advisor',
          text: res.text,
          data: res.data,
        },
      ])
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `adv-err-${Date.now()}`,
          sender: 'advisor',
          text: 'I encountered an issue processing your query. Please ask your question again.',
        },
      ])
    } finally {
      setChatLoading(false)
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
        }
      }, 50)
    }
  }

  const activeIdea = planResult?.ideas?.[selectedIdeaIdx]

  // Dynamic recalculations for simulator
  const activeWholesaleCost = Number(activeIdea?.unitEconomics?.wholesaleUnitCost?.replace(/[^0-9.]/g, '')) || 18
  const simContribution = Math.max(0, simSellingPrice - activeWholesaleCost)
  const simFixedCosts = Math.round(Number(budget) * 0.15)
  const simBreakEvenUnits = simContribution > 0 ? Math.ceil(simFixedCosts / simContribution) : 'N/A'
  const simMonthlyProfit = (simMonthlyUnits * simContribution) - simFixedCosts
  const simAnnualROI = Math.round((Math.max(0, simMonthlyProfit * 12) / Number(budget)) * 100)

  return (
    <div className="container ai-business-page" style={{ paddingTop: 32, paddingBottom: 64, color: '#354B32' }}>
      {/* Header */}
      <header className="page-header" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="pill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8, background: '#FAF6EE', border: '1px solid #354B32', color: '#354B32' }}>
              <LeafLogo size={16} /> Eco-Enterprise Financial Intelligence Platform
            </span>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontFamily: 'Fraunces, serif', color: '#354B32', margin: '4px 0 8px' }}>
              Green Business Advisor
            </h1>
            <p className="lead" style={{ maxWidth: 720, color: '#354B32', opacity: 0.88, margin: 0 }}>
              Discover, evaluate, and launch verified sustainable enterprises strictly engineered around your investment capital, local market demographics, and deterministic unit economics.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {savedPlansList.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSavedModal(true)}
                className="btn btn-outline"
                style={{ borderColor: '#354B32', color: '#354B32', padding: '8px 16px', fontSize: 13 }}
              >
                📂 Saved Plans ({savedPlansList.length})
              </button>
            )}
            {planResult && (
              <button
                type="button"
                onClick={() => { setPlanResult(null); setStep(1); }}
                className="btn btn-outline"
                style={{ borderColor: '#354B32', color: '#354B32', padding: '8px 16px', fontSize: 13 }}
              >
                ← New Assessment
              </button>
            )}
          </div>
        </div>
      </header>

      {/* VIEW A: MULTI-STEP FOUNDER ASSESSMENT WIZARD */}
      {!planResult && !loading && (
        <div className="card advisor-form-card" style={{ background: '#FAF6EE', border: '1.5px solid #354B32', borderRadius: 24, padding: 32, boxShadow: '0 12px 36px rgba(53, 75, 50, 0.08)' }}>
          {/* Step Progress Tracker */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 14, color: '#354B32' }}>
                Step {step} of 7: {
                  step === 1 ? 'Investment Capital' :
                  step === 2 ? 'Sustainable Industry Focus' :
                  step === 3 ? 'Operating Structure' :
                  step === 4 ? 'Target Market & Region' :
                  step === 5 ? 'Operational Sales Model' :
                  step === 6 ? 'Founder Experience & Bandwidth' :
                  'Final Review & Validation'
                }
              </strong>
              <span className="small muted">{Math.round((step / 7) * 100)}% Completed</span>
            </div>
            <div style={{ width: '100%', height: 6, background: '#E2D7C3', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${(step / 7) * 100}%`, height: '100%', background: '#354B32', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* STEP 1: INVESTMENT CAPITAL */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>1. Available Investment Capital (INR)</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Enter the exact liquid capital you can allocate. The financial engine strictly constrains all startup costs, initial inventory batches, and equipment to this amount.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
                {BUDGET_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => handleSelectPresetBudget(p.value)}
                    className="card"
                    style={{
                      padding: '14px 16px',
                      textAlign: 'left',
                      borderRadius: 14,
                      cursor: 'pointer',
                      border: budget === p.value && !isCustomBudget ? '2px solid #354B32' : '1px solid #C8BC9D',
                      background: budget === p.value && !isCustomBudget ? '#354B32' : '#FFFFFF',
                      color: budget === p.value && !isCustomBudget ? '#F3EBDD' : '#354B32',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <strong style={{ fontSize: 18, display: 'block', marginBottom: 2 }}>{p.label}</strong>
                    <span style={{ fontSize: 11.5, opacity: 0.85 }}>{p.desc}</span>
                  </button>
                ))}
              </div>

              <div style={{ background: '#FFFFFF', padding: 18, borderRadius: 16, border: '1px solid #C8BC9D', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#354B32' }}>Or enter custom budget:</span>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                  <span style={{ position: 'absolute', left: 14, top: 12, fontSize: 16, fontWeight: 700, color: '#354B32' }}>₹</span>
                  <input
                    type="text"
                    value={isCustomBudget ? customBudgetInput : budget}
                    onChange={handleCustomBudgetChange}
                    placeholder="e.g. 35000"
                    style={{ width: '100%', padding: '10px 14px 10px 32px', borderRadius: 10, border: '1.5px solid #354B32', fontSize: 16, fontWeight: 600, color: '#354B32' }}
                  />
                </div>
                <div style={{ fontSize: 13, color: '#354B32', fontWeight: 600 }}>
                  Selected: <span style={{ color: '#354B32', background: '#FAF6EE', padding: '4px 10px', borderRadius: 8, border: '1px solid #354B32' }}>₹{Number(budget).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: BUSINESS INTEREST */}
          {step === 2 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>2. Sustainable Industry Interest & Product Focus</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Select one or more sustainable product categories you are eager to sell or distribute.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {CATEGORY_OPTIONS.map((c) => {
                  const isSelected = selectedInterests.includes(c.id)
                  return (
                    <div
                      key={c.id}
                      onClick={() => toggleInterest(c.id)}
                      className="card"
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        border: isSelected ? '2px solid #354B32' : '1px solid #C8BC9D',
                        background: isSelected ? '#FAF6EE' : '#FFFFFF',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <span style={{ fontSize: 28 }}>{c.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: 14, color: '#354B32' }}>{c.id}</strong>
                          {isSelected && <span style={{ color: '#354B32', fontWeight: 700 }}>✓</span>}
                        </div>
                        <p className="small muted" style={{ margin: '4px 0 0', fontSize: 12 }}>{c.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 3: OPERATING STRUCTURE */}
          {step === 3 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>3. Desired Operating Structure & Physical Setup</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Choose where and how your venture will operate physically. This dictates fixed rent overheads and licensing criteria.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {OPERATING_STRUCTURES.map((s) => {
                  const isSelected = operatingStructure === s.id
                  return (
                    <div
                      key={s.id}
                      onClick={() => setOperatingStructure(s.id)}
                      className="card"
                      style={{
                        padding: 18,
                        borderRadius: 14,
                        cursor: 'pointer',
                        border: isSelected ? '2px solid #354B32' : '1px solid #C8BC9D',
                        background: isSelected ? '#FAF6EE' : '#FFFFFF',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong style={{ fontSize: 15, color: '#354B32' }}>{s.title}</strong>
                        {isSelected && <span style={{ color: '#354B32', fontWeight: 700 }}>✓</span>}
                      </div>
                      <p className="small muted" style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5 }}>{s.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 4: TARGET MARKET / LOCATION */}
          {step === 4 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>4. Target Market & Geographic Location</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Location influences footfall, local cafe density, freight delivery charges, and state-level single-use plastic enforcement.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>Country</label>
                  <input
                    type="text"
                    value={location.country}
                    onChange={(e) => setLocation({ ...location, country: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #354B32', background: '#FFFFFF' }}
                  />
                </div>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>State</label>
                  <input
                    type="text"
                    value={location.state}
                    onChange={(e) => setLocation({ ...location, state: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #354B32', background: '#FFFFFF' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>City</label>
                  <input
                    type="text"
                    value={location.city}
                    onChange={(e) => setLocation({ ...location, city: e.target.value })}
                    placeholder="e.g. Pune, Bengaluru, Jaipur"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #354B32', background: '#FFFFFF' }}
                  />
                </div>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>Target Locality / Suburb</label>
                  <input
                    type="text"
                    value={location.locality}
                    onChange={(e) => setLocation({ ...location, locality: e.target.value })}
                    placeholder="e.g. Koramangala / Indiranagar"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #354B32', background: '#FFFFFF' }}
                  />
                </div>
              </div>

              <div>
                <label className="small muted" style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>Target Customer Segment Description</label>
                <textarea
                  rows={2}
                  value={location.targetCustomer}
                  onChange={(e) => setLocation({ ...location, targetCustomer: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #354B32', background: '#FFFFFF', resize: 'vertical' }}
                />
              </div>
            </div>
          )}

          {/* STEP 5: OPERATIONAL SALES MODEL */}
          {step === 5 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>5. Primary Sales & Revenue Model</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Select how you intend to generate repeat transactions.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {OPERATIONAL_MODELS.map((m) => {
                  const isSelected = operationalModel === m
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setOperationalModel(m)}
                      className="card"
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: isSelected ? '2px solid #354B32' : '1px solid #C8BC9D',
                        background: isSelected ? '#354B32' : '#FFFFFF',
                        color: isSelected ? '#F3EBDD' : '#354B32',
                        fontWeight: 600,
                        fontSize: 14,
                        transition: 'all 0.18s ease',
                      }}
                    >
                      {m}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 6: FOUNDER EXPERIENCE & BANDWIDTH */}
          {step === 6 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>6. Founder Background & Operational Capacity</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Our Machine Learning models calibrate execution risk, recommended marketing playbooks, and timeline feasibility against your actual background.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
                {EXPERIENCE_LEVELS.map((lvl) => {
                  const isSelected = experienceLevel === lvl.id
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => setExperienceLevel(lvl.id)}
                      className="card"
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        cursor: 'pointer',
                        border: isSelected ? '2px solid #354B32' : '1px solid #C8BC9D',
                        background: isSelected ? '#FAF6EE' : '#FFFFFF',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <strong style={{ fontSize: 14, display: 'block', marginBottom: 4, color: '#354B32' }}>{lvl.label}</strong>
                      <p className="small muted" style={{ margin: 0, fontSize: 12 }}>{lvl.desc}</p>
                    </div>
                  )
                })}
              </div>

              <div style={{ background: '#FFFFFF', padding: 18, borderRadius: 16, border: '1px solid #C8BC9D', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>Daily Working Hours</label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={additionalDetails.hoursPerDay}
                    onChange={(e) => setAdditionalDetails({ ...additionalDetails, hoursPerDay: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #354B32' }}
                  />
                </div>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>Core Team Size</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={additionalDetails.teamSize}
                    onChange={(e) => setAdditionalDetails({ ...additionalDetails, teamSize: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #354B32' }}
                  />
                </div>
                <div>
                  <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>Risk Tolerance</label>
                  <select
                    value={additionalDetails.riskTolerance}
                    onChange={(e) => setAdditionalDetails({ ...additionalDetails, riskTolerance: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #354B32' }}
                  >
                    <option value="Conservative">Conservative (Capital preservation)</option>
                    <option value="Moderate">Moderate (Balanced growth)</option>
                    <option value="Aggressive">Aggressive (Rapid scaling)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: FINAL REVIEW & VALIDATION */}
          {step === 7 && (
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px', color: '#354B32' }}>7. Final Assessment Review & Plan Synthesis</h2>
              <p className="small muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
                Verify your parameters before the deterministic financial calculation and ML feasibility engine synthesize your business plans.
              </p>

              <div style={{ background: '#FFFFFF', padding: 22, borderRadius: 16, border: '1.5px solid #354B32', marginBottom: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  <div>
                    <span className="small muted" style={{ fontSize: 12 }}>Investment Capital</span>
                    <strong style={{ display: 'block', fontSize: 18, color: '#354B32' }}>₹{Number(budget).toLocaleString('en-IN')}</strong>
                    <button type="button" onClick={() => setStep(1)} className="small" style={{ color: '#354B32', textDecoration: 'underline', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Edit</button>
                  </div>

                  <div>
                    <span className="small muted" style={{ fontSize: 12 }}>Selected Focus</span>
                    <strong style={{ display: 'block', fontSize: 14, color: '#354B32' }}>{selectedInterests.join(', ')}</strong>
                    <button type="button" onClick={() => setStep(2)} className="small" style={{ color: '#354B32', textDecoration: 'underline', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Edit</button>
                  </div>

                  <div>
                    <span className="small muted" style={{ fontSize: 12 }}>Operating Structure</span>
                    <strong style={{ display: 'block', fontSize: 14, color: '#354B32' }}>{operatingStructure}</strong>
                    <button type="button" onClick={() => setStep(3)} className="small" style={{ color: '#354B32', textDecoration: 'underline', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Edit</button>
                  </div>

                  <div>
                    <span className="small muted" style={{ fontSize: 12 }}>Location</span>
                    <strong style={{ display: 'block', fontSize: 14, color: '#354B32' }}>{location.city}, {location.state}</strong>
                    <button type="button" onClick={() => setStep(4)} className="small" style={{ color: '#354B32', textDecoration: 'underline', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Edit</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, paddingTop: 20, borderTop: '1px solid #E2D7C3' }}>
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="btn btn-outline"
              style={{ padding: '10px 22px', borderColor: '#354B32', color: '#354B32', opacity: step === 1 ? 0.4 : 1 }}
            >
              ← Previous
            </button>

            {step < 7 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(7, s + 1))}
                className="btn btn-dark"
                style={{ background: '#354B32', color: '#F3EBDD', padding: '10px 26px' }}
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGenerate}
                className="btn btn-dark"
                style={{ background: '#354B32', color: '#F3EBDD', padding: '12px 32px', fontSize: 15, fontWeight: 700 }}
              >
                🚀 Synthesize Verified Business Plans
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW B: LOADING SCREEN WITH PROGRESS INDICATORS */}
      {loading && (
        <div className="card" style={{ background: '#FAF6EE', border: '1.5px solid #354B32', borderRadius: 24, padding: 48, textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '4px solid #E2D7C3', borderTopColor: '#354B32', margin: '0 auto 20px', animation: 'spin 1s linear infinite' }} />
          <h2 style={{ fontSize: 22, color: '#354B32', margin: '0 0 10px' }}>Synthesizing Sustainable Enterprise Models</h2>
          <p className="small muted" style={{ maxWidth: 520, margin: '0 auto 24px', lineHeight: 1.6 }}>
            Enforcing strict capital constraint (₹{Number(budget).toLocaleString('en-IN')}), evaluating Random Forest feasibility scoring, querying wholesale inventory pricing, and compiling 30-day roadmap milestones.
          </p>
        </div>
      )}

      {/* VIEW C: FULL RESULTS WORKSPACE & FINANCIAL DASHBOARD */}
      {planResult && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Executive Feasibility Banner */}
          <div className="card" style={{ background: '#FAF6EE', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 280 }}>
                <span className="pill-tag small" style={{ background: '#354B32', color: '#F3EBDD', marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckIcon size={14} /> ML Feasibility Score: {planResult.feasibilityScore}/100
                </span>
                <h2 style={{ fontSize: 20, color: '#354B32', margin: '4px 0 8px' }}>Executive Strategic Overview</h2>
                <p className="small" style={{ lineHeight: 1.6, margin: 0, color: '#354B32', opacity: 0.9 }}>
                  {planResult.executiveSummary}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setShowComparison(!showComparison)}
                  className="btn btn-outline"
                  style={{ borderColor: '#354B32', color: '#354B32', fontSize: 13, padding: '8px 16px' }}
                >
                  {showComparison ? '📊 Hide Comparison' : '⚖️ Compare Opportunities'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="btn btn-dark"
                  style={{ background: '#354B32', color: '#F3EBDD', fontSize: 13, padding: '8px 16px' }}
                >
                  📥 Export PDF Plan
                </button>
                <button
                  type="button"
                  onClick={handleSaveToMongo}
                  disabled={savingPlan || savedSuccess}
                  className="btn btn-outline"
                  style={{ borderColor: '#354B32', color: '#354B32', fontSize: 13, padding: '8px 16px' }}
                >
                  {savedSuccess ? '✓ Saved to Cloud' : savingPlan ? 'Saving...' : '💾 Save Plan'}
                </button>
              </div>
            </div>
          </div>

          {/* SIDE-BY-SIDE OPPORTUNITY COMPARISON VIEW */}
          {showComparison && (
            <div className="card" style={{ background: '#FFFFFF', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 18, color: '#354B32' }}>Side-by-Side Business Opportunity Comparison</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#FAF6EE', borderBottom: '1.5px solid #354B32' }}>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Business Concept</th>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Investment Capital</th>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Gross Margin</th>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Break-Even Benchmark</th>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Estimated Monthly Net</th>
                      <th style={{ padding: '10px 14px', color: '#354B32' }}>Execution Pace</th>
                    </tr>
                  </thead>
                  <tbody>
                    {planResult.ideas.map((idea, idx) => (
                      <tr key={idea.id || idx} style={{ borderBottom: '1px solid #E2D7C3' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 600, color: '#354B32' }}>{idea.title}</td>
                        <td style={{ padding: '12px 14px' }}>₹{Number(idea.totalCapexINR || budget).toLocaleString('en-IN')}</td>
                        <td style={{ padding: '12px 14px', color: '#354B32', fontWeight: 600 }}>{idea.unitEconomics?.grossMarginPercentage}</td>
                        <td style={{ padding: '12px 14px' }}>{idea.unitEconomics?.breakEvenUnitSales}</td>
                        <td style={{ padding: '12px 14px', fontWeight: 700, color: '#354B32' }}>{idea.unitEconomics?.estimatedMonthlyNetProfit}</td>
                        <td style={{ padding: '12px 14px' }}>30 Days to First Sale</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Model Selection Tabs */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {planResult.ideas.map((idea, idx) => (
              <button
                key={idea.id || idx}
                type="button"
                onClick={() => {
                  setSelectedIdeaIdx(idx)
                  const wh = Number(idea.unitEconomics?.wholesaleUnitCost?.replace(/[^0-9.]/g, '')) || 18
                  const ret = Number(idea.unitEconomics?.suggestedRetailPrice?.replace(/[^0-9.]/g, '')) || 42
                  setSimSellingPrice(ret)
                  setSimMonthlyUnits(Math.max(50, Math.round(budget / (wh * 1.5))))
                }}
                className="card"
                style={{
                  padding: '12px 20px',
                  borderRadius: 14,
                  cursor: 'pointer',
                  border: selectedIdeaIdx === idx ? '2px solid #354B32' : '1px solid #C8BC9D',
                  background: selectedIdeaIdx === idx ? '#354B32' : '#FFFFFF',
                  color: selectedIdeaIdx === idx ? '#F3EBDD' : '#354B32',
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>{idx + 1}. {idea.title}</span>
                <span className="pill-tag small" style={{ fontSize: 10, background: selectedIdeaIdx === idx ? '#F3EBDD' : '#FAF6EE', color: '#354B32' }}>
                  ₹{Number(idea.totalCapexINR || budget).toLocaleString('en-IN')}
                </span>
              </button>
            ))}
          </div>

          {/* ACTIVE CONCEPT WORKSPACE */}
          {activeIdea && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
              {/* Card 1: Overview & Budget Allocation */}
              <div className="card" style={{ background: '#FFFFFF', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                <div style={{ marginBottom: 18 }}>
                  <h3 style={{ fontSize: 22, color: '#354B32', margin: '0 0 6px', fontFamily: 'Fraunces, serif' }}>{activeIdea.title}</h3>
                  <p className="small italic muted" style={{ margin: '0 0 8px' }}>{activeIdea.tagline}</p>
                  <p className="small" style={{ margin: 0, lineHeight: 1.6, color: '#354B32' }}>{activeIdea.description}</p>
                </div>

                <div style={{ marginTop: 20 }}>
                  <h4 style={{ fontSize: 15, color: '#354B32', margin: '0 0 12px' }}>
                    Capital Allocation (Invariant: Sum Strictly Matches ₹{Number(budget).toLocaleString('en-IN')})
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                    {activeIdea.equipmentBreakdown.map((eq, i) => (
                      <div key={i} style={{ background: '#FAF6EE', padding: '12px 14px', borderRadius: 12, border: '1px solid #C8BC9D' }}>
                        <span className="small muted" style={{ display: 'block', fontSize: 11.5, marginBottom: 4 }}>{eq.item}</span>
                        <strong style={{ fontSize: 16, color: '#354B32' }}>₹{Number(eq.cost).toLocaleString('en-IN')}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: Interactive Unit Economics Simulator */}
              <div className="card" style={{ background: '#FAF6EE', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: '#354B32' }}>Interactive Unit Economics & Profit Simulator</h3>
                    <span className="small muted" style={{ fontSize: 12 }}>Test sensitivity by adjusting your retail price and monthly unit sales</span>
                  </div>
                  <span className="pill-tag small" style={{ background: '#354B32', color: '#F3EBDD' }}>
                    Wholesale COGS: ₹{activeWholesaleCost}/unit
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 20 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="small" style={{ fontWeight: 600 }}>Suggested Selling Price:</span>
                      <strong style={{ color: '#354B32' }}>₹{simSellingPrice}</strong>
                    </div>
                    <input
                      type="range"
                      min={activeWholesaleCost + 5}
                      max={activeWholesaleCost * 4}
                      value={simSellingPrice}
                      onChange={(e) => setSimSellingPrice(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#354B32' }}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="small" style={{ fontWeight: 600 }}>Target Monthly Volume:</span>
                      <strong style={{ color: '#354B32' }}>{simMonthlyUnits} units</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={600}
                      step={10}
                      value={simMonthlyUnits}
                      onChange={(e) => setSimMonthlyUnits(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#354B32' }}
                    />
                  </div>
                </div>

                {/* Recalculated Output Badges */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 12, border: '1px solid #354B32' }}>
                    <span className="small muted" style={{ fontSize: 11 }}>Unit Contribution Margin</span>
                    <strong style={{ display: 'block', fontSize: 18, color: '#354B32' }}>₹{simContribution}</strong>
                    <span className="small muted" style={{ fontSize: 11 }}>Gross: {Math.round((simContribution / simSellingPrice) * 100)}%</span>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 12, border: '1px solid #354B32' }}>
                    <span className="small muted" style={{ fontSize: 11 }}>Monthly Break-Even</span>
                    <strong style={{ display: 'block', fontSize: 18, color: '#354B32' }}>{simBreakEvenUnits} units</strong>
                    <span className="small muted" style={{ fontSize: 11 }}>Fixed: ₹{simFixedCosts}/mo</span>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 12, border: '1px solid #354B32' }}>
                    <span className="small muted" style={{ fontSize: 11 }}>Net Monthly Operating Profit</span>
                    <strong style={{ display: 'block', fontSize: 18, color: simMonthlyProfit > 0 ? '#354B32' : '#8A3232' }}>
                      ₹{simMonthlyProfit.toLocaleString('en-IN')}
                    </strong>
                    <span className="small muted" style={{ fontSize: 11 }}>{simMonthlyProfit > 0 ? 'Profitable' : 'Below Break-Even'}</span>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 12, border: '1px solid #354B32' }}>
                    <span className="small muted" style={{ fontSize: 11 }}>Projected Annual ROI</span>
                    <strong style={{ display: 'block', fontSize: 18, color: '#354B32' }}>{simAnnualROI}%</strong>
                    <span className="small muted" style={{ fontSize: 11 }}>On ₹{Number(budget).toLocaleString('en-IN')} capital</span>
                  </div>
                </div>
              </div>

              {/* Card 3: 30-Day Launch Roadmap */}
              <div className="card" style={{ background: '#FFFFFF', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 18, color: '#354B32' }}>Actionable 30-Day Launch Roadmap</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  {activeIdea.thirtyDayRoadmap.map((r, i) => (
                    <div key={i} style={{ background: '#FAF6EE', padding: 16, borderRadius: 14, border: '1px solid #E2D7C3' }}>
                      <span className="pill-tag small" style={{ background: '#354B32', color: '#F3EBDD', marginBottom: 6 }}>{r.phase}</span>
                      <strong style={{ display: 'block', fontSize: 14, color: '#354B32', marginBottom: 4 }}>{r.focus}</strong>
                      <p className="small muted" style={{ margin: 0, fontSize: 12, lineHeight: 1.5 }}>{r.task}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 4: Sourcing, Suppliers & Competitor Intelligence */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div className="card" style={{ background: '#FFFFFF', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 16, color: '#354B32' }}>Verified Sourcing & Suppliers</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {activeIdea.suppliers.map((s, idx) => (
                      <div key={idx} style={{ background: '#FAF6EE', padding: 12, borderRadius: 10, border: '1px solid #E2D7C3' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 13, color: '#354B32' }}>{s.category}</strong>
                          <span className="pill-tag small" style={{ fontSize: 10, background: '#354B32', color: '#F3EBDD' }}>{s.verificationStatus}</span>
                        </div>
                        <span className="small muted" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>{s.recommendedSource}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ background: '#FFFFFF', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 16, color: '#354B32' }}>Local Competitor Landscape</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {activeIdea.competitors.map((comp, idx) => (
                      <div key={idx} style={{ background: '#FAF6EE', padding: 12, borderRadius: 10, border: '1px solid #E2D7C3' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 13, color: '#354B32' }}>{comp.name}</strong>
                          <span className="small muted" style={{ fontSize: 11 }}>{comp.type}</span>
                        </div>
                        <span className="small" style={{ fontSize: 12, display: 'block', marginTop: 4, color: '#354B32' }}>
                          <b>Your Edge:</b> {comp.advantage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 5: Interactive AI Business Adviser Chat Drawer */}
              <div className="card" style={{ background: '#FAF6EE', border: '1.5px solid #354B32', borderRadius: 20, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#354B32', color: '#F3EBDD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    🤖
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, color: '#354B32' }}>Interactive AI Business Adviser</h3>
                    <span className="small muted" style={{ fontSize: 12 }}>Context-aware follow-up calculations grounded in your plan</span>
                  </div>
                </div>

                {/* Suggested Question Chips */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                  {[
                    'What if I sell only 50 units per month?',
                    'Can I start this business with ₹5,000?',
                    'Can I earn ₹50,000 per month?',
                    'What are my biggest risks?',
                    'Give me another business idea.',
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setChatInput(q); }}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #354B32',
                        borderRadius: 20,
                        padding: '6px 12px',
                        fontSize: 12,
                        cursor: 'pointer',
                        color: '#354B32',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Chat Log Window */}
                <div
                  ref={chatScrollRef}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #C8BC9D',
                    borderRadius: 14,
                    padding: 16,
                    maxHeight: 280,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    marginBottom: 12,
                  }}
                >
                  {chatMessages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                        background: m.sender === 'user' ? '#354B32' : '#FAF6EE',
                        color: m.sender === 'user' ? '#F3EBDD' : '#354B32',
                        padding: '10px 14px',
                        borderRadius: 14,
                        maxWidth: '85%',
                        fontSize: 13,
                        lineHeight: 1.5,
                        whiteSpace: 'pre-line',
                        border: m.sender === 'user' ? 'none' : '1px solid #E2D7C3',
                      }}
                    >
                      {m.text}
                    </div>
                  ))}
                  {chatLoading && (
                    <div style={{ alignSelf: 'flex-start', color: '#354B32', fontSize: 12, fontStyle: 'italic' }}>
                      Adviser is analyzing and recalculating financials...
                    </div>
                  )}
                </div>

                {/* Input form */}
                <form onSubmit={handleSendChatMessage} style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question about unit economics, licensing, or cafe acquisition..."
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1.5px solid #354B32',
                      background: '#FFFFFF',
                      fontSize: 13,
                      color: '#354B32',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="btn btn-dark"
                    style={{ background: '#354B32', color: '#F3EBDD', padding: '10px 20px', fontSize: 13 }}
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SAVED PLANS MODAL DRAWER */}
      {showSavedModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#FAF6EE', border: '2px solid #354B32', borderRadius: 20, width: '100%', maxWidth: 640, maxHeight: '80vh', overflowY: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, color: '#354B32' }}>Saved Business Plans in MongoDB</h3>
              <button type="button" onClick={() => setShowSavedModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#354B32' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {savedPlansList.map((plan) => (
                <div key={plan._id} style={{ background: '#FFFFFF', padding: 16, borderRadius: 12, border: '1px solid #C8BC9D' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ fontSize: 15, color: '#354B32' }}>{plan.title}</strong>
                      <span className="small muted" style={{ display: 'block', marginTop: 2 }}>
                        Budget: ₹{Number(plan.budget || 15000).toLocaleString('en-IN')} · {plan.category} · {plan.location}
                      </span>
                    </div>
                    <span className="small muted">{new Date(plan.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setBudget(plan.budget)
                        setPlanResult({
                          executiveSummary: plan.executiveSummary,
                          feasibilityScore: 88,
                          ideas: plan.ideas,
                        })
                        setSelectedIdeaIdx(0)
                        setShowSavedModal(false)
                      }}
                      className="btn btn-outline small"
                      style={{ padding: '4px 12px', fontSize: 12, borderColor: '#354B32', color: '#354B32' }}
                    >
                      Load into Workspace
                    </button>
                    <a
                      href={`http://localhost:3001/api/business-advisor/report/${plan._id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-dark small"
                      style={{ padding: '4px 12px', fontSize: 12, background: '#354B32', color: '#F3EBDD', textDecoration: 'none' }}
                    >
                      Download PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
