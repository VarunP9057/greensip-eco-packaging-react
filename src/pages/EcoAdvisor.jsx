import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useOrders } from '../context/OrdersContext.jsx'
import { LeafLogo, ShieldIcon, RecycleIcon, GlobeIcon, ArrowIcon } from '../components/Icons.jsx'
import { formatINR } from '../data/pricing.js'

export default function EcoAdvisor() {
  const { notify } = useOrders()

  // Inputs
  const [bottlesPerWeek, setBottlesPerWeek] = useState(7)
  const [cupsPerWeek, setCupsPerWeek] = useState(5)
  const [strawsPerWeek, setStrawsPerWeek] = useState(4)
  const [householdSize, setHouseholdSize] = useState(1)

  // Report state
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState(null)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [saving, setSaving] = useState(false)

  // Interactive Material LCA Comparison State
  const [materialA, setMaterialA] = useState('glass')
  const [materialB, setMaterialB] = useState('plastic')
  const [lcaLoading, setLcaLoading] = useState(false)
  const [lcaResult, setLcaResult] = useState(null)

  const runComparison = async (matA = materialA, matB = materialB) => {
    setLcaLoading(true)
    try {
      const res = await api.compareMaterials({ materialA: matA, materialB: matB })
      setLcaResult(res)
    } catch {
      notify('Could not retrieve material LCA data.')
    } finally {
      setLcaLoading(false)
    }
  }

  useEffect(() => {
    runComparison('glass', 'plastic')
  }, [])

  const handleCalculate = async (e) => {
    if (e) e.preventDefault()
    setLoading(true)
    setSavedSuccess(false)
    try {
      const res = await api.calculateEcoImpact({
        singleUseBottlesPerWeek: bottlesPerWeek,
        singleUseCupsPerWeek: cupsPerWeek,
        plasticStrawsPerWeek: strawsPerWeek,
        householdSize,
      })
      setReport(res)
    } catch {
      notify('Failed to generate audit report.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveToMongo = async () => {
    if (!report) return
    setSaving(true)
    try {
      await api.saveSustainabilityReport({
        inputs: {
          singleUseBottlesPerWeek: bottlesPerWeek,
          singleUseCupsPerWeek: cupsPerWeek,
          plasticStrawsPerWeek: strawsPerWeek,
          householdSize,
        },
        metrics: report.metrics,
        assumptions: report.assumptions,
        recommendations: report.recommendations,
      })
      setSavedSuccess(true)
      notify('Sustainability audit report saved to MongoDB cloud!')
    } catch {
      notify('Could not save report to database.')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="container eco-advisor-page">
      <header className="page-header">
        <span className="pill-tag"><LeafLogo size={16} />AI Feature 4: Impact Audit Engine</span>
        <h1>Sustainability & Eco-Impact Advisor</h1>
        <p className="lead">
          Calculate your household or workplace plastic footprint. Discover verified alternatives, transparent lifecycle math, and measurable emissions reductions.
        </p>
      </header>

      {/* Calculator Inputs Card */}
      <div className="card eco-form-card">
        <h3>1. Enter Your Weekly Single-Use Plastic Usage</h3>
        <p className="muted small">Estimate the disposable items consumed before switching to circular drinkware:</p>

        <form onSubmit={handleCalculate} className="eco-inputs-grid">
          <div className="field">
            <label htmlFor="eco-bottles">
              Plastic Water / Soft Drink Bottles (per week): <strong>{bottlesPerWeek}</strong>
            </label>
            <input
              id="eco-bottles"
              type="range"
              min="0"
              max="50"
              value={bottlesPerWeek}
              onChange={(e) => setBottlesPerWeek(Number(e.target.value))}
            />
            <span className="small muted">e.g. 500ml or 1L PET packaged water bottles</span>
          </div>

          <div className="field">
            <label htmlFor="eco-cups">
              Disposable Coffee / Chai Paper Cups (per week): <strong>{cupsPerWeek}</strong>
            </label>
            <input
              id="eco-cups"
              type="range"
              min="0"
              max="40"
              value={cupsPerWeek}
              onChange={(e) => setCupsPerWeek(Number(e.target.value))}
            />
            <span className="small muted">Takeaway cups containing poly-lining</span>
          </div>

          <div className="field">
            <label htmlFor="eco-straws">
              Single-Use Plastic Straws (per week): <strong>{strawsPerWeek}</strong>
            </label>
            <input
              id="eco-straws"
              type="range"
              min="0"
              max="30"
              value={strawsPerWeek}
              onChange={(e) => setStrawsPerWeek(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="eco-hh">Household or Team Members: <strong>{householdSize}</strong></label>
            <input
              id="eco-hh"
              type="range"
              min="1"
              max="15"
              value={householdSize}
              onChange={(e) => setHouseholdSize(Number(e.target.value))}
            />
          </div>

          <button type="submit" className="btn btn-dark eco-calc-btn" disabled={loading}>
            {loading ? 'Computing Verified Audit…' : 'Calculate Annual Environmental Impact ✦'}
          </button>
        </form>
      </div>

      {/* 2. Interactive Material Life Cycle Analysis (LCA) Comparison Tool */}
      <section className="card eco-lca-card" style={{ marginTop: 28, padding: 24, borderRadius: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <span className="pill-tag"><RecycleIcon size={16} />Material Life Cycle Analysis (LCA)</span>
            <h3 style={{ margin: '6px 0 4px', fontSize: 22, color: '#354B32' }}>Cradle-to-Grave Material Environmental Comparison</h3>
            <p className="muted small">
              Compare verified lifecycle impacts across circular materials vs single-use plastics: carbon, water, degradation, and microplastic toxicity.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="chip"
              onClick={() => { setMaterialA('glass'); setMaterialB('plastic'); runComparison('glass', 'plastic') }}
              style={{ background: materialA === 'glass' && materialB === 'plastic' ? '#354B32' : '#F3EBDD', color: materialA === 'glass' && materialB === 'plastic' ? '#F3EBDD' : '#1C2C1A', border: '1px solid var(--line)', fontSize: 12, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, borderRadius: 999 }}
            >
              Glass vs Plastic
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => { setMaterialA('paper'); setMaterialB('plastic'); runComparison('paper', 'plastic') }}
              style={{ background: materialA === 'paper' && materialB === 'plastic' ? '#354B32' : '#F3EBDD', color: materialA === 'paper' && materialB === 'plastic' ? '#F3EBDD' : '#1C2C1A', border: '1px solid var(--line)', fontSize: 12, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, borderRadius: 999 }}
            >
              Paper vs Plastic
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => { setMaterialA('steel'); setMaterialB('glass'); runComparison('steel', 'glass') }}
              style={{ background: materialA === 'steel' && materialB === 'glass' ? '#354B32' : '#F3EBDD', color: materialA === 'steel' && materialB === 'glass' ? '#F3EBDD' : '#1C2C1A', border: '1px solid var(--line)', fontSize: 12, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, borderRadius: 999 }}
            >
              Steel vs Glass
            </button>
          </div>
        </div>

        {/* Selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 20 }}>
          <div className="field">
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}>Material A (Chosen Option):</label>
            <select
              value={materialA}
              onChange={(e) => {
                setMaterialA(e.target.value)
                runComparison(e.target.value, materialB)
              }}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#FFFFFF', fontSize: 14, color: '#1C2C1A' }}
            >
              <option value="glass">Thermal Borosilicate Glass</option>
              <option value="paper">Unbleached Kraft Paper (Plant-Wax)</option>
              <option value="plastic">PET Plastic (Single-Use Commercial)</option>
              <option value="steel">Food-Grade Stainless Steel (304)</option>
            </select>
          </div>

          <div className="field">
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}>Material B (Comparison Benchmark):</label>
            <select
              value={materialB}
              onChange={(e) => {
                setMaterialB(e.target.value)
                runComparison(materialA, e.target.value)
              }}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#FFFFFF', fontSize: 14, color: '#1C2C1A' }}
            >
              <option value="plastic">PET Plastic (Single-Use Commercial)</option>
              <option value="glass">Thermal Borosilicate Glass</option>
              <option value="paper">Unbleached Kraft Paper (Plant-Wax)</option>
              <option value="steel">Food-Grade Stainless Steel (304)</option>
            </select>
          </div>
        </div>

        {/* Comparison Cards & Verdict */}
        {lcaLoading ? (
          <div style={{ textAlign: 'center', padding: '30px 0' }} className="muted">
            Analyzing lifecycle databases & environmental impact metrics…
          </div>
        ) : lcaResult ? (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
              {/* Material A Card */}
              <div className="card" style={{ background: '#FFFFFF', padding: 20, borderRadius: 12, border: '2px solid #354B32' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="pill-tag small" style={{ background: '#354B32', color: '#F3EBDD' }}>{lcaResult.materialA.category}</span>
                  <strong style={{ color: '#354B32', fontSize: 13 }}>EcoScore: {lcaResult.materialA.ecoScore}</strong>
                </div>
                <h4 style={{ margin: '0 0 12px', fontSize: 18, color: '#354B32' }}>{lcaResult.materialA.name}</h4>
                <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Carbon Footprint:</span>
                    <strong>{lcaResult.materialA.carbonPerUseKg} kg CO₂e</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Water Consumed:</span>
                    <strong>{lcaResult.materialA.waterConsumedLiters} Liters</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Recyclability:</span>
                    <strong>{lcaResult.materialA.recyclabilityRate}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Degradation:</span>
                    <strong>{lcaResult.materialA.degradationTimeline}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">Microplastic Risk:</span>
                    <strong style={{ color: lcaResult.materialA.microplasticRisk.includes('Zero') ? '#2E7D32' : '#C62828' }}>
                      {lcaResult.materialA.microplasticRisk}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Material B Card */}
              <div className="card" style={{ background: '#FAF6EF', padding: 20, borderRadius: 12, border: '1.5px solid var(--line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="pill-tag small">{lcaResult.materialB.category}</span>
                  <strong style={{ opacity: 0.8, fontSize: 13 }}>EcoScore: {lcaResult.materialB.ecoScore}</strong>
                </div>
                <h4 style={{ margin: '0 0 12px', fontSize: 18, color: '#1C2C1A' }}>{lcaResult.materialB.name}</h4>
                <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Carbon Footprint:</span>
                    <strong>{lcaResult.materialB.carbonPerUseKg} kg CO₂e</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Water Consumed:</span>
                    <strong>{lcaResult.materialB.waterConsumedLiters} Liters</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Recyclability:</span>
                    <strong>{lcaResult.materialB.recyclabilityRate}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}>
                    <span className="muted">Degradation:</span>
                    <strong>{lcaResult.materialB.degradationTimeline}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">Microplastic Risk:</span>
                    <strong style={{ color: lcaResult.materialB.microplasticRisk.includes('Zero') ? '#2E7D32' : '#C62828' }}>
                      {lcaResult.materialB.microplasticRisk}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Verdict Callout Banner */}
            <div style={{ background: '#354B32', color: '#F3EBDD', padding: '16px 20px', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 18 }}>🌱</span>
                <strong style={{ fontSize: 15 }}>Environmental Verdict: {lcaResult.carbonSavingsPercentage}% Carbon Reduction</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.95 }}>
                {lcaResult.verdict}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {/* Generated Report */}
      {report && (
        <section className="eco-report-section">
          <div className="report-header-banner card">
            <div>
              <span className="pill-tag"><GlobeIcon size={16} />Verified Eco-Impact Assessment</span>
              <h2>Your Annual Environmental Savings</h2>
              <p className="muted small">Transparently calculated over 52 weeks across your household</p>
            </div>
            <div className="report-actions">
              <button className="btn btn-outline" onClick={handleSaveToMongo} disabled={saving || savedSuccess}>
                {savedSuccess ? '✓ Saved in MongoDB' : saving ? 'Saving…' : '☁ Save Audit Report'}
              </button>
              <button className="btn btn-dark" onClick={handlePrint}>
                🖨 Print / Export Report
              </button>
            </div>
          </div>

          {/* Impact Metrics KPI Grid */}
          <div className="eco-kpi-grid">
            <div className="card kpi-card">
              <span className="kpi-icon"><RecycleIcon size={32} /></span>
              <strong className="kpi-val green">{report.metrics.annualPlasticsDiverted.toLocaleString()}</strong>
              <span className="kpi-label">Single-Use Plastics Diverted</span>
              <small className="muted">Kept out of landfills & coastal marine ecosystems</small>
            </div>

            <div className="card kpi-card">
              <span className="kpi-icon"><GlobeIcon size={32} /></span>
              <strong className="kpi-val">{report.metrics.annualCarbonSavedKg} kg</strong>
              <span className="kpi-label">Carbon Emissions (CO2e) Avoided</span>
              <small className="muted">Equivalent to taking ~{(report.metrics.annualCarbonSavedKg * 4).toFixed(0)} km off roads</small>
            </div>

            <div className="card kpi-card">
              <span className="kpi-icon">💧</span>
              <strong className="kpi-val">{report.metrics.annualWaterSavedLiters.toLocaleString()} L</strong>
              <span className="kpi-label">Manufacturing Water Saved</span>
              <small className="muted">Industrial cooling & PET bottle blowing savings</small>
            </div>

            <div className="card kpi-card highlight">
              <span className="kpi-icon">💰</span>
              <strong className="kpi-val green">{formatINR(report.metrics.annualFinancialSavingsINR)}</strong>
              <span className="kpi-label">Annual Financial Savings</span>
              <small className="muted">Money saved vs purchasing bottled water daily</small>
            </div>
          </div>

          {/* Tree Equivalent Banner */}
          <div className="card tree-equivalent-banner">
            <div className="tree-icon-circle">🌳</div>
            <div>
              <h3>Carbon Offset Equivalence: {report.metrics.equivalentTreesPlanted} Mature Trees</h3>
              <p className="muted">
                Your annual carbon reduction of {report.metrics.annualCarbonSavedKg} kg CO2e equals the annual carbon sequestration of approximately {report.metrics.equivalentTreesPlanted} urban trees growing for a full year.
              </p>
            </div>
          </div>

          {/* Transparent Assumptions & Scientific Baseline */}
          <div className="card assumptions-card">
            <h4>Transparent Scientific Assumptions & Methodology</h4>
            <p className="muted small">
              Unlike generic eco-calculators, GreenSip publishes all baseline metrics transparently:
            </p>
            <div className="assumptions-table">
              {report.assumptions.map((a, i) => (
                <div key={i} className="assumption-row">
                  <strong>{a.metric}:</strong>
                  <span>{a.assumption}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tailored Product Recommendations */}
          <div className="eco-recommendations-section">
            <h3>Personalized Recommendations for Your Daily Routine</h3>
            <div className="rec-cards-grid">
              {report.recommendations.map((rec, i) => (
                <div key={i} className="card rec-item-card">
                  <span className="pill-tag small">{rec.category}</span>
                  <h4>{rec.title}</h4>
                  <p className="small muted">{rec.description}</p>
                  <div className="rec-product-link">
                    <Link to={`/product/${rec.productId}`} className="btn btn-dark">
                      Switch to {rec.suggestedProduct} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

