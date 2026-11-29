import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon, LeafLogo, RecycleIcon, ShieldIcon } from '../components/Icons.jsx'
import ImageHotspots from '../components/ImageHotspots.jsx'
import storyNatureHeroImg from '../assets/our_story/story_hero_nature.jpg'
import heroBottleImg from '../assets/our_story/story_hero_bottle.jpg'
import crisisBeachImg from '../assets/our_story/story_crisis_beach.jpg'
import sketchDeskImg from '../assets/our_story/story_sketch_desk.jpg'
import transformOldImg from '../assets/our_story/story_transform_old.jpg'
import transformIdeaImg from '../assets/our_story/story_transform_idea.jpg'
import transformFutureImg from '../assets/our_story/story_transform_future.jpg'
import leafMaterialImg from '../assets/our_story/story_leaf_material.jpg'
import sketchDesignImg from '../assets/our_story/story_sketch_design.jpg'
import forestCanopyImg from '../assets/our_story/story_forest_canopy.jpg'
import footerBottleImg from '../assets/our_story/story_footer_bottle.jpg'
import storyVideo from '../assets/life.mp4'

export default function About() {
  const [showVideo, setShowVideo] = useState(false)

  return (
    <div className="story-page">
      {/* 1. HERO BANNER: "From Nature, Back to Nature" */}
      <section className="container story-hero-banner-wrap" style={{ paddingTop: 28, paddingBottom: 24 }}>
        <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 40px rgba(53, 75, 50, 0.12)' }}>
          <ImageHotspots 
            src={storyNatureHeroImg} 
            alt="From Nature, Back to Nature - GreenSip Our Story" 
            w={1024} 
            h={384}
            className="story-nature-hero-banner"
            spots={[
              { 
                label: 'Explore Our Journey', 
                x1: 60, 
                y1: 246, 
                x2: 216, 
                y2: 286, 
                onClick: () => document.getElementById('crisis')?.scrollIntoView({ behavior: 'smooth' }) 
              }
            ]} 
          />
        </div>
      </section>

      {/* 2. CRISIS BANNER: "450 years - THE PROBLEM WE COULDN'T IGNORE" */}
      <section id="crisis" className="story-crisis-banner">
        <div className="story-crisis-inner container">
          <div className="story-crisis-media">
            <img 
              src={crisisBeachImg} 
              alt="Single use plastic bottle discarded on beach" 
              className="story-crisis-beach-img"
            />
          </div>
          <div className="story-crisis-content">
            <span className="story-crisis-kicker">THE PROBLEM WE COULDN'T IGNORE</span>
            <h2 className="story-crisis-stat">450 years</h2>
            <p className="story-crisis-desc">
              A commonly cited estimate for how long a plastic bottle may take to break down in the environment.
            </p>
            <p className="story-crisis-quote">
              A 15-minute habit. A 450-year legacy.
            </p>
          </div>
          <div className="story-crisis-globe-graphic" aria-hidden="true">
            <svg viewBox="0 0 160 160" fill="none" className="crisis-globe-svg">
              <circle cx="80" cy="80" r="70" stroke="rgba(243, 235, 221, 0.45)" strokeWidth="1.5" strokeDasharray="4 4" />
              <ellipse cx="80" cy="80" rx="35" ry="70" stroke="rgba(243, 235, 221, 0.35)" strokeWidth="1.2" />
              <line x1="10" y1="80" x2="150" y2="80" stroke="rgba(243, 235, 221, 0.35)" strokeWidth="1.2" />
              <path d="M55 45 C70 50, 95 35, 110 50 C120 60, 115 85, 100 95 C85 105, 60 90, 50 110" stroke="rgba(243, 235, 221, 0.6)" strokeWidth="1.5" fill="none" />
              <path d="M125 120 C140 100, 155 125, 140 145 C125 140, 120 130, 125 120 Z" fill="rgba(243, 235, 221, 0.2)" stroke="rgba(243, 235, 221, 0.6)" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
      </section>

      {/* 3. MISSION SECTION: "It Started with One Question" */}
      <section id="mission" className="container story-question-section">
        <div className="story-question-card card">
          <div className="story-question-grid">
            <div className="story-question-media">
              <img 
                src={sketchDeskImg} 
                alt="GreenSip prototype bottle and sketchbook" 
                className="story-desk-img"
              />
            </div>

            <div className="story-question-content">
              <span className="story-kicker-pill">
                <LeafLogo size={14} color="#354B32" /> It Started with One Question
              </span>
              <h2 className="story-question-title">
                What if a bottle could be<br />
                beautiful, practical, and responsible?
              </h2>
              <p className="story-question-desc">
                From a single idea to a greener tomorrow, GreenSip was born
                out of a desire to rethink everyday products and reduce
                our environmental footprint.
              </p>
            </div>

            <div className="story-milestones-column">
              <div className="story-milestone-item">
                <div className="milestone-badge">1</div>
                <div className="milestone-text">
                  <strong>The Realization</strong>
                  <span>Plastic was everywhere.</span>
                </div>
              </div>

              <div className="story-milestone-item">
                <div className="milestone-badge">2</div>
                <div className="milestone-text">
                  <strong>The Idea</strong>
                  <span>Rethink the materials we use every day.</span>
                </div>
              </div>

              <div className="story-milestone-item">
                <div className="milestone-badge">3</div>
                <div className="milestone-text">
                  <strong>The Mission</strong>
                  <span>Create sustainable drinkware people actually love.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE TRANSFORMATION: "From Plastic to a Greener Future" */}
      <section className="container story-transformation-section">
        <div className="story-transformation-card card">
          <div className="transformation-grid">
            <div className="transformation-left">
              <span className="story-kicker-pill">
                <LeafLogo size={14} color="#354B32" /> The Transformation
              </span>
              <h2 className="transformation-title">
                From Plastic<br />
                to a Greener Future
              </h2>
              <p className="transformation-desc">
                A journey of innovation, design, and deep respect for our planet.
              </p>
              <Link to="/paper" className="btn btn-dark story-btn-journey">
                Explore the Journey →
              </Link>
            </div>

            <div className="transformation-evolution-track">
              {/* Step 1 */}
              <div className="evolution-stage">
                <div className="stage-image-box">
                  <img src={transformOldImg} alt="Single-use plastic bottle" className="stage-img" />
                </div>
                <span className="stage-badge-pill">01 — The Old Way</span>
                <p className="stage-caption">A bottle designed for minutes.</p>
              </div>

              <div className="evolution-divider" aria-hidden="true">›</div>

              {/* Step 2 */}
              <div className="evolution-stage">
                <div className="stage-image-box">
                  <img src={transformIdeaImg} alt="GreenSip idea prototype bottle" className="stage-img" />
                </div>
                <span className="stage-badge-pill">02 — The GreenSip Idea</span>
                <p className="stage-caption">Rethinking hydration.</p>
              </div>

              <div className="evolution-divider" aria-hidden="true">›</div>

              {/* Step 3 */}
              <div className="evolution-stage">
                <div className="stage-image-box">
                  <img src={transformFutureImg} alt="GreenSip circular finished bottle" className="stage-img" />
                </div>
                <span className="stage-badge-pill">03 — A Better Tomorrow</span>
                <p className="stage-caption">Sustainable by design.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NATURE IS OUR BLUEPRINT */}
      <section className="container story-blueprint-section">
        <div className="story-blueprint-grid">
          <div className="story-blueprint-photos">
            <div className="blueprint-photo-card">
              <img src={leafMaterialImg} alt="Plant-based cellulose fibers" className="blueprint-img" />
              <div className="blueprint-tag">
                <span>🍃 Plant-Based Materials</span>
              </div>
            </div>

            <div className="blueprint-photo-card">
              <img src={sketchDesignImg} alt="Thoughtful product blueprint sketching" className="blueprint-img" />
              <div className="blueprint-tag">
                <span>📐 Thoughtful Design</span>
              </div>
            </div>

            <div className="blueprint-photo-card">
              <img src={forestCanopyImg} alt="Forest canopy for a lighter footprint" className="blueprint-img" />
              <div className="blueprint-tag">
                <span>🌲 A Lighter Footprint</span>
              </div>
            </div>
          </div>

          <div className="story-blueprint-copy">
            <span className="story-kicker-pill">
              <LeafLogo size={14} color="#354B32" /> Nature is Our Blueprint
            </span>
            <h2 className="blueprint-title">
              Inspired by nature.<br />
              Designed for tomorrow.
            </h2>
            <p className="blueprint-desc">
              From plant-based paper to minimal design, every detail reflects our commitment to a cleaner, greener planet.
            </p>
          </div>
        </div>
      </section>

      {/* 6. THE GREENSIP PROMISE (METRICS BAR) */}
      <section className="story-promise-banner">
        <div className="story-promise-inner container">
          <div className="promise-headline-col">
            <span className="promise-kicker">
              <LeafLogo size={14} color="#F3EBDD" /> The GreenSip Promise
            </span>
            <h2 className="promise-title">
              Small choices.<br />
              Lasting change.
            </h2>
          </div>

          <div className="promise-metrics-grid">
            <div className="promise-metric-col">
              <div className="promise-icon"><LeafLogo size={24} color="#F3EBDD" /></div>
              <strong className="promise-val">0%</strong>
              <span className="promise-lbl">Plastic in our bottles</span>
            </div>

            <div className="promise-metric-col">
              <div className="promise-icon"><RecycleIcon size={24} color="#F3EBDD" /></div>
              <strong className="promise-val">Less Plastic</strong>
              <span className="promise-lbl">in Landfills</span>
            </div>

            <div className="promise-metric-col">
              <div className="promise-icon"><ShieldIcon size={24} color="#F3EBDD" /></div>
              <strong className="promise-val">A Greener</strong>
              <span className="promise-lbl">Planet</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CINEMATIC CALLOUT BANNER */}
      <section className="story-final-cta-section container">
        <div className="story-final-card">
          <div className="story-final-content">
            <h2 className="story-final-title">
              The planet doesn't need<br />
              more bottles. It needs <em>better</em> ones.
            </h2>
            <div className="story-final-actions">
              <Link to="/shop" className="btn story-btn-beige">
                Explore GreenSip →
              </Link>
              <Link to="/bottle-studio" className="btn story-btn-ghost">
                Design Your Bottle
              </Link>
            </div>
          </div>

          <div className="story-final-visual">
            <img 
              src={footerBottleImg} 
              alt="GreenSip eco bottle resting in natural sunlight" 
              className="story-footer-bottle-img"
            />
            <div className="story-final-script-note">
              <span>Together for a greener tomorrow ♡</span>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {showVideo && (
        <div className="story-video-modal-backdrop" onClick={() => setShowVideo(false)}>
          <div className="story-video-modal-card" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button" 
              className="video-modal-close" 
              onClick={() => setShowVideo(false)}
              aria-label="Close video"
            >
              ✕
            </button>
            <video 
              src={storyVideo} 
              controls 
              autoPlay 
              className="story-modal-video"
            />
          </div>
        </div>
      )}
    </div>
  )
}
