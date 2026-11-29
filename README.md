# GreenSip – Premium, AI-Powered Sustainable E-Commerce Platform

GreenSip is a commercial-grade, AI-powered circular e-commerce platform dedicated to eradicating single-use plastics through unbleached kraft paper bottles, reusable borosilicate glassware, and zero-waste edible drinkware.

---

## 1. Key Architectural Features

- **Cinematic 3D Scroll-Controlled Bottle Experience**: Built with Three.js and GSAP ScrollTrigger. The bottle travels through four distinct scenes: Hero entrance, Scroll tilt & anatomy, Gutter transition (slipping behind a central beige gap and emerging into the circular phase), and Product landing onto an elegant pedestal surface with contact shadow settling and reversible physics.
- **Four Integrated AI Engines**:
  1. **Green Business Advisor**: AI-powered sustainable enterprise generator that produces feasibility models, unit economics, 30-day action plans, and exportable PDF plans.
  2. **AI Bottle Customization Studio**: Real-time 3D customizer with 360° rotation, prompt-based AI concept generation, dynamic logo projection, engraved initials, and sustainable packaging options.
  3. **GreenBot AI Shopping Assistant**: Catalog-grounded conversational agent that compares materials, filters by budget, and adds items directly to the cart.
  4. **Sustainability & Eco-Impact Advisor**: Verified environmental calculator displaying plastics diverted, CO2 avoided, manufacturing water saved, tree equivalents, and financial savings.
- **Server-Verified Checkout & Real MongoDB Persistence**:
  - Secure `/api/orders/checkout` endpoint calculates trusted server-side prices, applies validated coupons (`GREENSIP10`, `ZEROPLASTIC`), and generates unique order numbers (`GS-2026-XXXX`).
  - Mongoose models: `Order`, `Product`, `CustomBottleDesign`, `SavedBusinessPlan`, `SustainabilityReport`.
  - Orders are written directly to MongoDB before displaying confirmation.
- **20 Complete Commercial Pages**:
  1. Home (`/`)
  2. Shop All (`/shop`)
  3. Paper Essentials (`/paper`)
  4. Glass Essentials (`/glass`)
  5. Edible Essentials (`/edible`)
  6. Individual Product Details (`/product/:id`)
  7. Search & Drinkware Matcher (`/search`)
  8. Shopping Cart (`/cart`)
  9. Secure Checkout (`/checkout`)
  10. Order Confirmation with Celebratory Confetti (`/order-confirmation/:id`)
  11. Order History & Live Tracking (`/orders` & `/track-order`)
  12. GreenSip AI Hub (`/ai-hub`)
  13. AI Business Advisor (`/ai-business-advisor`)
  14. AI Bottle Customization Studio (`/bottle-studio`)
  15. GreenBot AI Shopping Assistant (`/greenbot`)
  16. Sustainability & Eco-Impact Advisor (`/eco-advisor`)
  17. About Us & Circular Mission (`/about`)
  18. Commercial & B2B Contact (`/contact`)
  19. Frequently Asked Questions (`/faq`)
  20. Privacy Policy & Terms of Service (`/privacy-terms`)

---

## 2. Tech Stack

- **Frontend**: React 18, Vite 5, React Router 6, Three.js, GSAP 3 (ScrollTrigger), Canvas-Confetti.
- **Backend**: Node.js (ES Modules), Express 4, Mongoose 8, MongoDB Community / Atlas, Cors, Dotenv.
- **AI Integrations**: Gemini 1.5 Flash API (optional with `GEMINI_API_KEY`) + High-Performance Deterministic Eco Engine.

---

## 3. Quick Start & Commands

### Prerequisites
- Node.js (v18+)
- MongoDB running locally at `mongodb://127.0.0.1:27017/greensip` or a MongoDB Atlas connection string.

### Setup Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` configuration:
```env
PORT=3001
MONGO_URL=mongodb://127.0.0.1:27017/greensip
# Optional: GEMINI_API_KEY=your_gemini_key_here
```

### Install Dependencies
```bash
npm install
```

### Start the Backend (MongoDB & API)
```bash
npm run server
# Server starts at http://localhost:3001
```

### Start the Frontend Development Server
In a second terminal:
```bash
npm run dev
# Vite runs at http://localhost:5173
```

### Build for Production
```bash
npm run build
```

### Run Verification & Regression Tests
```bash
npm test
```

---

## 4. Backend API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | Lists products with optional filtering by `material`, `category`, `life`, `search` |
| `GET` | `/api/products/:id` | Detailed catalog product specifications |
| `POST` | `/api/orders/checkout` | Authoritatively calculates pricing, validates products, writes order to MongoDB, returns unique order number `GS-2026-XXXX` |
| `GET` | `/api/orders` | Retrieves order history sorted by newest |
| `GET` | `/api/orders/:id` | Retrieves single order by MongoDB `_id` or `orderNumber` |
| `GET` | `/api/orders/track/:orderNumber` | Returns live order tracking timeline and status updates |
| `POST` | `/api/custom-designs` | Saves 3D custom bottle design to MongoDB |
| `GET` | `/api/custom-designs` | Lists saved custom bottle designs |
| `POST` | `/api/business-plans` | Saves generated business blueprint to MongoDB |
| `GET` | `/api/business-plans` | Lists saved business plans |
| `POST` | `/api/sustainability-reports` | Saves eco-impact audit report to MongoDB |
| `GET` | `/api/sustainability-reports/:id` | Retrieves saved sustainability report |
| `POST` | `/api/ai/business-advisor` | Generates 3–5 tailored business blueprints with financials and 30-day roadmap |
| `POST` | `/api/ai/bottle-design` | Generates aesthetic colorways, slogans, and typography from natural language prompts |
| `POST` | `/api/ai/chat` | Conversational GreenBot grounded strictly in catalog products and real prices |
| `POST` | `/api/ai/eco-advisor` | Transparent calculations for plastics diverted, carbon avoided, and tree equivalents |

---

## 5. Verification Results

All automated verification tests (`npm test`) execute against MongoDB and verify:
1. **Server Pricing Engine**: Accurate subtotal, tier delivery rates, and promo discount calculations.
2. **MongoDB Order Persistence**: End-to-end insertion, read-back, and verification.
3. **AI Business Advisor**: Complete structured generation across investment levels.
4. **AI Bottle Studio Concept Engine**: Prompt processing, palette generation, and slogan drafting.
5. **GreenBot Shopping Assistant**: Zero-hallucination catalog grounding with direct cart links.
6. **Sustainability Impact Engine**: Mathematical verification of EPA-based carbon and water savings.
