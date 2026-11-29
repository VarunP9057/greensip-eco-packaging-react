import ScrollBottleHero from '../components/ScrollBottleHero.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import ChoiceCard from '../components/ChoiceCard.jsx'
import ScrollShowcaseVideo from '../components/ScrollShowcaseVideo.jsx'
import { LeafLogo } from '../components/Icons.jsx'

// Assets
import paperImg from '../assets/cut/paper_bottle.png'
import glassImg from '../assets/cut/glass_classic.png'
import edibleImg from '../assets/cut/edible_medium.png'

export default function Home() {
  return (
    <>
      {/* 1. Cinematic 3D Wooden/Kraft Bottle Hero with GSAP ScrollTrigger */}
      <ScrollBottleHero />

      {/* 2. Brand Introduction: Circular Design Ethos (Clean editorial, no hero photo) */}
      <section className="container brand-intro-section">
        <div className="intro-card card">
          <span className="pill-tag"><LeafLogo size={16} />Our Circular Ethos</span>
          <h2>A World Without Single-Use Plastics is Within Reach</h2>
          <p className="lead">
            Every minute, 1.2 million single-use plastic bottles enter global landfills and oceans. GreenSip was founded to prove that everyday hydration can be luxurious, aesthetic, and completely harmonious with nature.
          </p>
          <div className="intro-pillars-grid">
            <div className="intro-pillar">
              <span className="pillar-num">01</span>
              <h4>1-Day Paper Circularity</h4>
              <p>Featherlight, brandable kraft bottles with plant wax barriers. 100% compostable within 90 days.</p>
            </div>
            <div className="intro-pillar">
              <span className="pillar-num">02</span>
              <h4>1-Year Glass Reusability</h4>
              <p>Pure borosilicate glass that endures daily drops and dishwashing while keeping water tasting fresh.</p>
            </div>
            <div className="intro-pillar">
              <span className="pillar-num">03</span>
              <h4>Zero-Waste Edible Craft</h4>
              <p>Crispy baked grain cups you eat after finishing your espresso or dessert. Zero waste left behind.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Curated Sustainable Collections (Paper, Glass, Edible) */}
      <section className="container collections-section">
        <SectionTitle
          title="Curated Sustainable Collections"
          subtitle="Select your preferred material lifecycle: Paper, Glass or Edible"
        />
        <div className="choices">
          <ChoiceCard
            to="/paper"
            tone="beige"
            img={paperImg}
            title="Paper Essentials"
            text="Unbleached kraft bottles, cups with lids, and marine-safe straws. Starts at ₹12."
          />
          <ChoiceCard
            to="/glass"
            tone="mint"
            img={glassImg}
            title="Glass Essentials"
            text="Pure borosilicate bottles, silicone jackets, and travel flasks. Starts at ₹150."
          />
          <ChoiceCard
            to="/edible"
            tone="peach"
            img={edibleImg}
            title="Edible Essentials"
            text="Drink it, then eat the cup! Delicious baked grain drinkware. Starts at ₹10."
          />
        </div>
      </section>

      {/* 4. Cinematic Showcase Video with Scroll Parallax */}
      <ScrollShowcaseVideo />
    </>
  )
}
