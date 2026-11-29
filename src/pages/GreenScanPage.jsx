import { Link } from 'react-router-dom'
import { LeafLogo, ShieldIcon, RecycleIcon, ArrowIcon } from '../components/Icons.jsx'
import AiBottleScanner from '../components/AiBottleScanner.jsx'

export default function GreenScanPage() {
  return (
    <div className="container greenscan-page" style={{ paddingTop: 36, paddingBottom: 64 }}>
      {/* Breadcrumb / Back Link */}
      <div style={{ marginBottom: 16 }}>
        <Link to="/ai-hub" className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
          ← Back to AI Suite
        </Link>
      </div>

      {/* Page Header */}
      <header className="page-header center" style={{ textAlign: 'center', marginBottom: 36 }}>
        <span className="pill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: '0 auto 12px' }}>
          <LeafLogo size={16} /> AI Feature 1: Vision Material Analyzer & Circular Matcher
        </span>
        <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontFamily: 'Fraunces, serif', color: '#354B32', margin: '0 0 10px' }}>
          GreenScan AI™ Bottle Scanner
        </h1>
        <p className="lead" style={{ maxWidth: 680, margin: '0 auto', color: '#354B32', opacity: 0.88 }}>
          Upload or photograph any single-use plastic bottle, takeaway coffee cup, or gym shaker. Our computer vision and OCR engine extracts resin identification codes, audits environmental toxicity, and recommends matching zero-plastic GreenSip circular alternatives.
        </p>
      </header>

      {/* Main Interactive Scanner Component */}
      <AiBottleScanner />

      {/* Technical Methodology Banner */}
      <section className="card" style={{ marginTop: 36, padding: 24, borderRadius: 16, border: '1.5px solid var(--line)', background: '#FAF6EF' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ fontSize: 32 }}>🔬</div>
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, color: '#354B32' }}>How GreenScan AI Identifies Polymers</h3>
            <p className="small muted" style={{ margin: '0 0 12px', lineHeight: 1.6 }}>
              Consumer camera photos are analyzed using a multi-stage vision pipeline:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div style={{ background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--line)' }}>
                <strong style={{ fontSize: 13, color: '#354B32' }}>1. OCR Symbol Detection</strong>
                <p className="small muted" style={{ margin: '4px 0 0', fontSize: 12 }}>
                  Detects triangular SPI resin identification codes (#1 PET, #2 HDPE, #5 PP) and printed volume marks on bottle labels.
                </p>
              </div>
              <div style={{ background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--line)' }}>
                <strong style={{ fontSize: 13, color: '#354B32' }}>2. Vector Similarity Search</strong>
                <p className="small muted" style={{ margin: '4px 0 0', fontSize: 12 }}>
                  Embeds container attributes to query the real GreenSip catalog, matching the closest size, material, and circular alternative.
                </p>
              </div>
              <div style={{ background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--line)' }}>
                <strong style={{ fontSize: 13, color: '#354B32' }}>3. Verified EPA WARM Math</strong>
                <p className="small muted" style={{ margin: '4px 0 0', fontSize: 12 }}>
                  Applies standardized lifecycle carbon factors (82.8g CO₂e per 500ml PET) to compute verifiable emissions reductions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
