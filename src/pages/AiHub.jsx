import { Link } from 'react-router-dom'
import { LeafLogo, ShieldIcon, GlobeIcon, RecycleIcon, ArrowIcon } from '../components/Icons.jsx'
import AiBottleScanner from '../components/AiBottleScanner.jsx'

export default function AiHub() {
  const aiModules = [
    {
      id: 'bottle-scanner',
      title: 'GreenScan AI™ Bottle Scanner',
      tag: 'Vision Material Analyzer & Matcher',
      description: 'Upload or snap a photo of any bottle, takeaway cup, or shaker. GreenScan AI audits polymer toxicity, microplastic risk, and matches your exact GreenSip zero-plastic replacement.',
      to: '/greenscan',
      promptExample: '“Scan my 500ml Aquafina bottle and suggest a zero-plastic alternative.”',
      icon: '📷',
    },
    {
      id: 'business-advisor',
      title: 'Green Business Advisor',
      tag: 'Eco-Entrepreneurship Engine',
      description: 'Turn your capital into a profitable sustainable enterprise. Generates customized business ideas, raw material sourcing, unit economics, and 30-day launch roadmaps.',
      to: '/ai-business-advisor',
      promptExample: '“I have ₹25,000 and want to supply zero-waste drinkware to local cafes.”',
      icon: '💼',
    },
    {
      id: 'bottle-studio',
      title: 'AI Bottle Customization Studio',
      tag: 'Interactive 3D Design Suite',
      description: 'Design custom paper and glass bottles in real-time 3D. Input text prompts to generate matching aesthetic colorways, typography, and sustainable packaging.',
      to: '/bottle-studio',
      promptExample: '“Scandinavian forest mist with moss green body and unbleached kraft cap.”',
      icon: '✨',
    },
    {
      id: 'greenbot',
      title: 'GreenBot AI Shopping Assistant',
      tag: 'Catalog-Grounded Conversational AI',
      description: 'Chat with our intelligent eco-assistant. Compares materials, filters by exact budget, suggests personalized sustainable gifts, and adds items directly to your cart.',
      to: '/greenbot',
      promptExample: '“Suggest a sustainable gym bottle under ₹500 that won’t break.”',
      icon: '🤖',
    },
    {
      id: 'eco-advisor',
      title: 'Sustainability & Eco-Impact Advisor',
      tag: 'Verified Impact Audit & Calculator',
      description: 'Calculate your annual reduction in plastic bottles, carbon emissions avoided, water saved, and money saved when switching from single-use plastics to GreenSip circular drinkware.',
      to: '/eco-advisor',
      promptExample: '“Audit my household of 3 using 15 plastic bottles per week.”',
      icon: '🌍',
    },
  ]

  return (
    <div className="container ai-hub-page">
      <header className="ai-hub-header">
        <span className="pill-tag"><LeafLogo size={16} />Intelligent Sustainable Commerce</span>
        <h1>GreenSip AI Suite</h1>
        <p className="lead">
          Combining artificial intelligence with circular industrial design. Empowering customers to design custom products, launch green businesses, and measure verified environmental savings.
        </p>
      </header>

      {/* Metrics Row */}
      <div className="ai-stats-banner card">
        <div className="stat-col">
          <strong>14,200+</strong>
          <span>Custom Bottles Designed</span>
        </div>
        <div className="stat-col">
          <strong>₹1.8 Cr+</strong>
          <span>Green Business Plans Evaluated</span>
        </div>
        <div className="stat-col">
          <strong>185,000+</strong>
          <span>Single-Use Plastics Prevented</span>
        </div>
        <div className="stat-col">
          <strong>100%</strong>
          <span>Catalog & Scientific Grounding</span>
        </div>
      </div>

      {/* AI Modules Grid */}
      <div className="ai-modules-grid">
        {aiModules.map((mod) => (
          <article key={mod.id} className="card ai-module-card">
            <div className="mod-top">
              <span className="mod-icon">{mod.icon}</span>
              <span className="pill-tag small">{mod.tag}</span>
            </div>
            <h3>{mod.title}</h3>
            <p className="mod-desc">{mod.description}</p>
            <div className="mod-example">
              <span className="small muted">Sample Query:</span>
              <p className="small italic">{mod.promptExample}</p>
            </div>
            <Link to={mod.to} className="btn btn-dark mod-btn">
              Launch {mod.title} <ArrowIcon size={16} />
            </Link>
          </article>
        ))}
      </div>

      {/* Embedded Live GreenScan AI Scanner */}
      <AiBottleScanner />

      {/* Grounding and Ethics Disclosure */}
      <div className="card ai-ethics-card">
        <div className="ethics-content">
          <ShieldIcon size={28} />
          <div>
            <h4>Strict Grounding & Environmental Transparency</h4>
            <p className="muted small">
              Our AI engines are grounded in verified material science, transparent manufacturing unit economics, and our real product catalog.
              We never invent phantom eco-certifications, fabricate financial guarantees, or present fictional carbon offset credits.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

