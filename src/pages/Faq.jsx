import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LeafLogo, ArrowIcon } from '../components/Icons.jsx'

export default function Faq() {
  const [openIdx, setOpenIdx] = useState(0)

  const faqs = [
    {
      category: 'Materials & Durability',
      q: 'How does the GreenSip paper bottle hold liquids without leaking or disintegrating?',
      a: 'Our paper bottles are pressure-formed from unbleached FSC-certified virgin tree cellulose. The interior is coated with a microscopic layer of food-grade plant wax (carnauba and beeswax) that prevents moisture penetration. They are rigorously tested to hold cold water, chilled juices, and cold brew coffee for over 24 hours without softening.',
    },
    {
      category: 'Materials & Durability',
      q: 'Can GreenSip edible cups hold piping hot coffee or tea?',
      a: 'Yes! Our edible cups are baked under high temperature from a dense artisanal grain blend (millet, oats, wheat). They easily withstand hot liquids up to 85°C for over 40 minutes without losing structural crispness. Once finished, you simply eat the biscuit cup—leaving zero landfill waste!',
    },
    {
      category: 'Materials & Durability',
      q: 'Is the Borosilicate Glass bottle dishwasher safe?',
      a: 'Yes. Pure borosilicate glass is thermal-shock resistant from -20°C to +150°C and safe for top-rack dishwasher cycles. For bamboo or cork stoppers and silicone sleeves, we recommend quick hand-washing in warm soapy water.',
    },
    {
      category: 'Customization & Branding',
      q: 'Can I upload my own company or personal logo for custom printing?',
      a: 'Absolutely! Our AI Bottle Studio and product customizers allow instant PNG and JPG logo uploads. We print using non-toxic water-based eco-inks and precision laser engraving that will never leach into your drink.',
    },
    {
      category: 'Customization & Branding',
      q: 'Is there a minimum order quantity (MOQ) for custom bottles?',
      a: 'None! You can order a single custom bottle for yourself or a gift. For commercial B2B orders of 50+ units, we provide volume wholesale pricing and complimentary digital proofing.',
    },
    {
      category: 'Shipping & Delivery',
      q: 'What does "Climate-Neutral Delivery" mean?',
      a: 'Every single GreenSip order is shipped in 100% plastic-free recycled unbleached cardboard boxes sealed with water-activated paper tape. We calculate and offset 100% of transport emissions through certified regional afforestation projects across India.',
    },
    {
      category: 'Shipping & Delivery',
      q: 'What are the delivery timelines across India?',
      a: 'Standard orders typically arrive within 3 to 5 business days in metro cities (Bengaluru, Mumbai, Delhi, Hyderabad, Chennai) and 4 to 6 business days for other regional locations. Express Green Delivery delivers in 1 to 2 business days.',
    },
    {
      category: 'Sustainability & Circularity',
      q: 'How do I dispose of a GreenSip paper bottle when done?',
      a: 'GreenSip paper bottles are 100% biodegradable and compostable. You can place them in your home compost heap or municipal wet/dry recycling bins. They naturally break down into organic matter in approximately 90 days without toxic microplastics.',
    },
  ]

  return (
    <div className="container faq-page">
      <header className="page-header">
        <span className="pill-tag"><LeafLogo size={16} />Frequently Asked Questions</span>
        <h1>Everything You Need to Know About GreenSip</h1>
        <p className="lead">
          Find transparent answers about our circular materials, custom branding, shipping logistics, and environmental commitments.
        </p>
      </header>

      <div className="faq-accordion-list">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx
          return (
            <div key={idx} className={`card faq-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="faq-question-btn"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
              >
                <div>
                  <span className="faq-category-tag">{faq.category}</span>
                  <h3>{faq.q}</h3>
                </div>
                <span className="faq-toggle-icon">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="faq-answer-pane">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Still have questions banner */}
      <div className="card faq-contact-banner">
        <div>
          <h3>Still have questions or need custom bulk pricing?</h3>
          <p className="muted small">
            Our corporate sustainability team is ready to answer specific technical, material, or wholesale supply inquiries.
          </p>
        </div>
        <Link to="/contact" className="btn btn-dark">
          Contact Our Team →
        </Link>
      </div>
    </div>
  )
}

