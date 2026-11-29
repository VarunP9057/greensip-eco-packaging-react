import { LeafLogo, ShieldIcon } from '../components/Icons.jsx'

export default function PrivacyTerms() {
  return (
    <div className="container legal-page">
      <header className="page-header">
        <span className="pill-tag"><ShieldIcon size={16} />Legal Transparency & Privacy</span>
        <h1>Privacy Policy & Terms of Service</h1>
        <p className="lead">
          Last updated: January 2026. Commercial disclosures, customer data protection, and environmental integrity standards.
        </p>
      </header>

      <div className="card legal-content-card">
        <section className="legal-section">
          <h2>1. Privacy Commitment & Data Usage</h2>
          <p>
            GreenSip Technologies Pvt. Ltd. (“GreenSip”, “we”, “our”) is dedicated to honoring your privacy. We collect only the minimal information required to process your sustainable orders, provide authentic tracking updates, and deliver responsive customer support.
          </p>
          <p>
            When you place an order, we collect your name, delivery address, phone number, and email. This data is stored securely in our MongoDB database with encryption at rest and in transit. We never sell, rent, or monetize personal customer records to third-party ad networks.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Terms of Commerce & Order Placement</h2>
          <p>
            By submitting an order on GreenSip, you confirm that the provided shipping details are accurate. All product prices on the website are displayed in Indian Rupees (INR) and are verified by our backend server before order persistence.
          </p>
          <p>
            Upon clicking “Place Order”, our server authoritatively computes all item quantities, customizations, delivery fees, and discounts, writes an immutable record to MongoDB, and generates a unique Order Reference Number (e.g. <code>GS-2026-XXXX</code>).
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Environmental & Material Claims Disclosure</h2>
          <p>
            All sustainability statistics, carbon avoidance figures, and plastic diversion metrics displayed on this website are calculated using peer-reviewed lifecycle assessment baselines (including EPA WARM and Ellen MacArthur Foundation standards).
          </p>
          <p>
            We do not manufacture exaggerated or unsubstantiated green claims. Our paper bottles biodegrade in standard organic composting environments within 90 days. Our edible cups are composed entirely of food-grade grain flours and plant extracts.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. AI Advisory Disclaimer</h2>
          <p>
            The Green Business Advisor and AI Bottle Studio provide modeling and concept generation based on customer parameters. All revenue figures, initial investments, and profit margins are clearly labeled as feasibility estimates. GreenSip does not offer commercial underwriting or profit guarantees.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Returns & Quality Assurance</h2>
          <p>
            We stand 100% behind the craftsmanship of every circular product we manufacture. If any item arrives damaged in transit, contact us at <code>support@greensip.eco</code> with your order number within 7 days for an immediate replacement or full refund.
          </p>
        </section>
      </div>
    </div>
  )
}

