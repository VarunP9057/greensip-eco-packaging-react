import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LeafLogo, ShieldIcon, CheckIcon, ArrowIcon } from '../components/Icons.jsx'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    inquiryType: 'custom-branding',
    estimatedUnits: '1-50',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in your name, email, and inquiry details.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <div className="container contact-page">
      <header className="page-header">
        <span className="pill-tag"><LeafLogo size={16} />Connect With GreenSip</span>
        <h1>Commercial Inquiries & Customer Care</h1>
        <p className="lead">
          Whether you need custom logo branding, cafe wholesale supply, corporate gifting hampers, or consumer assistance, our team is here for you.
        </p>
      </header>

      <div className="contact-grid">
        {/* Left: Contact Form */}
        <div className="contact-form-pane card">
          {submitted ? (
            <div className="contact-success-state">
              <div className="success-icon-circle">
                <CheckIcon size={36} color="#354B32" />
              </div>
              <h2>Thank You, {form.name}!</h2>
              <p className="lead">
                Your message regarding <strong>{form.inquiryType.replace(/-/g, ' ')}</strong> has been received by our sustainability desk.
              </p>
              <p className="muted small">
                Our team will reply to <strong>{form.email}</strong> within 1 business day with specifications and wholesale tier pricing.
              </p>
              <button
                className="btn btn-outline"
                style={{ marginTop: 24 }}
                onClick={() => {
                  setSubmitted(false)
                  setForm({
                    name: '',
                    email: '',
                    phone: '',
                    organization: '',
                    inquiryType: 'custom-branding',
                    estimatedUnits: '1-50',
                    message: '',
                  })
                }}
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2>Send an Inquiry</h2>
              {error && <p className="error" style={{ marginBottom: 16 }}>{error}</p>}

              <div className="form-grid two-col">
                <div className="field">
                  <label htmlFor="ct-name">Your Full Name *</label>
                  <input
                    id="ct-name"
                    type="text"
                    required
                    placeholder="e.g. Varun Pawar"
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ct-email">Email Address *</label>
                  <input
                    id="ct-email"
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid two-col">
                <div className="field">
                  <label htmlFor="ct-phone">Mobile / WhatsApp Number</label>
                  <input
                    id="ct-phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ct-org">Company / Cafe / Organization</label>
                  <input
                    id="ct-org"
                    type="text"
                    placeholder="e.g. Blue Peak Roastery"
                    value={form.organization}
                    onChange={(e) => set('organization', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid two-col">
                <div className="field">
                  <label htmlFor="ct-inquiry">Inquiry Category</label>
                  <select
                    id="ct-inquiry"
                    value={form.inquiryType}
                    onChange={(e) => set('inquiryType', e.target.value)}
                  >
                    <option value="custom-branding">Custom Logo & Bottle Branding</option>
                    <option value="cafe-supply">Cafe & Roastery Wholesale Supply</option>
                    <option value="corporate-gifting">Corporate Sustainable Gifting Hampers</option>
                    <option value="hotel-hospitality">Hotel & Resort Zero-Waste Conversion</option>
                    <option value="general-support">General Customer Support</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ct-units">Estimated Volume Requirement</label>
                  <select
                    id="ct-units"
                    value={form.estimatedUnits}
                    onChange={(e) => set('estimatedUnits', e.target.value)}
                  >
                    <option value="1-50">1 to 50 Units (Sample / Individual)</option>
                    <option value="50-250">50 to 250 Units (Small Event / Team)</option>
                    <option value="250-1000">250 to 1,000 Units (Commercial Bulk)</option>
                    <option value="1000+">1,000+ Units (Enterprise / Franchise)</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="ct-msg">Your Message / Requirements *</label>
                <textarea
                  id="ct-msg"
                  rows={4}
                  required
                  placeholder="Tell us about your event dates, preferred materials (paper, glass, edible), branding requirements, or any specific questions…"
                  value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-dark" style={{ width: '100%', marginTop: 8 }}>
                Send Inquiry to GreenSip Team →
              </button>
            </form>
          )}
        </div>

        {/* Right: Contact Information & HQ */}
        <aside className="contact-info-pane">
          <div className="card info-box">
            <h3>Headquarters & Eco Hub</h3>
            <p className="muted small">
              GreenSip Technologies Pvt. Ltd.<br />
              Eco Innovation Park, 14th Main, Indiranagar<br />
              Bengaluru, Karnataka 560038, India
            </p>
            <hr className="divider-line" />
            <h4>Direct Channels</h4>
            <p className="small">
              <strong>Support Email:</strong>{' '}
              <a href="mailto:support@greensip.eco" className="green">support@greensip.eco</a>
            </p>
            <p className="small">
              <strong>Wholesale Desk:</strong>{' '}
              <a href="mailto:b2b@greensip.eco" className="green">b2b@greensip.eco</a>
            </p>
            <p className="small">
              <strong>Partner Hotline:</strong> +91 (080) 4920-3800
            </p>
            <p className="small muted">Hours: Monday – Saturday, 9:00 AM – 6:30 PM IST</p>
          </div>

          <div className="card info-box faq-shortcut-box">
            <h4>Looking for Instant Answers?</h4>
            <p className="small muted">
              Check our comprehensive FAQ section covering material science, care tips, shipping logistics, and custom printing.
            </p>
            <Link to="/faq" className="btn btn-outline" style={{ marginTop: 12 }}>
              Visit FAQ Center →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
