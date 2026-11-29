import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { LeafLogo, ArrowIcon, ShieldIcon, RecycleIcon } from './Icons.jsx'
const VIDEO_URL = '/greensip_paper_bottle_showcase.mp4'

/**
 * Cinematic Scroll Showcase Video Component
 * - Muted without audio
 * - Controlled with smooth scrolling parallax/scaling effect
 * - Strictly 2-colour palette: Warm Beige (#F3EBDD) and Forest Green (#354B32)
 */
export default function ScrollShowcaseVideo() {
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !frameRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const windowHeight = window.innerHeight || document.documentElement.clientHeight
      
      // Calculate progress when container is in view (0 when enters bottom, 1 when leaves top)
      const totalDist = windowHeight + rect.height
      const currentDist = windowHeight - rect.top
      const rawProgress = currentDist / totalDist
      const progress = Math.min(Math.max(rawProgress, 0), 1)

      // Cinematic scale and border-radius scroll effect
      // When entering: slightly smaller scale (0.94), expands to 1.0 at center, then eases out
      const centerDist = Math.abs(progress - 0.5) * 2 // 0 at center, 1 at edges
      const scale = 1.0 - centerDist * 0.05
      frameRef.current.style.transform = `scale(${scale.toFixed(3)})`
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <section ref={containerRef} className="scroll-video-section">
      <div className="container scroll-video-inner">
        {/* Editorial Heading */}
        <div className="scroll-video-header">
          <div className="scroll-video-badge">
            <span className="pill-tag">
              <LeafLogo size={16} /> 100% Unbleached Paper Bottle
            </span>
            <span className="pill-tag">
              <RecycleIcon size={16} /> Zero Plastic Liner
            </span>
          </div>
          <h2 className="scroll-video-title">
            Engineered from Nature.<br />
            <span>Captured in Motion.</span>
          </h2>
          <p className="scroll-video-subtitle">
            Watch the GreenSip kraft paper bottle perform in real life. Molded Scandinavian tree cellulose, natural carnauba plant-wax seal, and a precision leak-proof satin cap.
          </p>
        </div>

        {/* Video Stage Frame with Scroll Transform */}
        <div ref={frameRef} className="scroll-video-frame-wrap">
          <div className="scroll-video-frame">
            <video
              ref={videoRef}
              src={VIDEO_URL}
              muted
              autoPlay
              loop
              playsInline
              preload="metadata"
              aria-label="GreenSip Paper Bottle Cinematic Showcase"
            />
          </div>

          {/* Unobstructed Feature Badges Strip (cleanly positioned under video) */}
          <div className="scroll-video-meta-strip">
            <div className="video-meta-pill">
              <ShieldIcon size={14} />
              <span>Food-Grade Plant-Wax Barrier</span>
            </div>
            <div className="video-meta-pill">
              <LeafLogo size={14} />
              <span>100% Unbleached Scandinavian Cellulose</span>
            </div>
            <div className="video-meta-pill">
              <RecycleIcon size={14} />
              <span>0% Microplastics · 100% Compostable</span>
            </div>
          </div>
        </div>

        {/* Supporting Stat Tiles */}
        <div className="scroll-video-stats-grid">
          <div className="card video-stat-card">
            <strong>0%</strong>
            <span>Microplastics</span>
            <p className="small muted">Pure natural cellulose in contact with your water</p>
          </div>
          <div className="card video-stat-card">
            <strong>82%</strong>
            <span>Lower Carbon</span>
            <p className="small muted">Compared to traditional single-use PET bottles</p>
          </div>
          <div className="card video-stat-card">
            <strong>180 Days</strong>
            <span>Home Compostable</span>
            <p className="small muted">Returns safely to soil with zero toxic leachate</p>
          </div>
        </div>

        {/* CTA */}
        <div className="scroll-video-cta-row">
          <Link to="/bottle-studio" className="btn btn-dark">
            Customize This Bottle in 3D <ArrowIcon size={16} />
          </Link>
          <Link to="/paper" className="btn btn-outline">
            Explore Paper Essentials
          </Link>
        </div>
      </div>
    </section>
  )
}

