# 🌿 GreenSip 2.0 — Comprehensive Master Project Report
### *Sustainable Commerce, Circular Drinkware Industrial Design & Multi-Modal AI Systems*

---

## 1. Executive Summary & Brand Identity

**GreenSip** is an enterprise-grade sustainable drinkware platform combining circular material engineering, interactive WebGL 3D design, and multi-modal Artificial Intelligence. Designed to eliminate single-use plastics from consumer beverage chains, the platform operates as both a direct-to-consumer circular retail ecosystem and a B2B sustainability intelligence hub.

### Core Brand Attributes
* **Design Philosophy**: Minimalist, tactile, organic, and functionally grounded.
* **Primary Color Palette**: Strictly restricted to two harmonized tones:
  * **Warm Beige (`#F3EBDD`)**: Primary organic substrate background tone.
  * **Forest Green (`#354B32`)**: Contrast primary accent, typography, structural borders, and buttons.
* **Core Technological Pillars**:
  1. **Circular Drinkware Catalog**: High-barrier unbleached Scandinavian kraft paper bottles, thermal borosilicate glass travel carafes, and edible grain biscuit cups.
  2. **GreenScan AI™**: Computer vision material analyzer and OCR polymer identification microservice.
  3. **GreenBot AI**: Catalog-grounded, zero-hallucination conversational shopping assistant.
  4. **AI 3D Bottle Customization Studio**: Real-time Three.js WebGL procedural bottle modeling, material finishes, and custom typography projection.
  5. **Green Business Advisor**: Deterministic financial intelligence engine, Scikit-Learn feasibility modeling, and ReportLab PDF business plan generation.
  6. **Sustainability & Eco-Impact Advisor**: EPA WARM-calibrated environmental lifecycle impact auditor.

---

## 2. High-Level System Architecture

The project is structured as a resilient, decoupled three-tier microservice architecture:

```mermaid
flowchart TD
    Client["Client Browser\nVite + React 18 + Three.js\n(Port 5173)"]
    
    subgraph Gateway ["Backend API Gateway (Port 3001)"]
        Express["Express.js Server\nMiddleware & CORS"]
        Mongoose["Mongoose ODM"]
        PricingEngine["Deterministic Pricing Engine"]
        AdvisorController["Business Advisor Controller"]
        Proxy["Multipart Vision Proxy"]
    end
    
    subgraph Database ["Persistence Layer (Port 27017)"]
        MongoDB[("MongoDB Database\n(greensip)")]
    end
    
    subgraph Microservice ["Python AI & CV Microservice (Port 8000)"]
        FastAPI["FastAPI Engine"]
        CV_Pipeline["GreenScan Vision & OCR Pipeline\n(MobileNetV3 + SPI 1-7)"]
        ML_Advisor["Scikit-Learn Feasibility & Regressor\n(Random Forest + Ridge)"]
        FinEngine["Deterministic Financial Engine\n(Budget Allocation Invariants)"]
        PDFGen["ReportLab PDF Builder"]
    end

    Client -->|HTTP / JSON / WebSockets| Express
    Express --> Mongoose
    Mongoose --> MongoDB
    Express --> PricingEngine
    Express --> AdvisorController
    Express --> Proxy
    
    Proxy -->|Multipart Form-Data| FastAPI
    AdvisorController -->|REST API| FastAPI
    
    FastAPI --> CV_Pipeline
    FastAPI --> ML_Advisor
    FastAPI --> FinEngine
    FastAPI --> PDFGen
```

---

## 3. Frontend Architecture (`src/`)

Built with **React 18** and **Vite**, the frontend consists of 20 distinct routed views, dynamic theme providers, WebGL viewports, and custom UI components.

### 3.1 Routing Matrix (`HashRouter`)
All pages are routed via React Router with hash-based history for static host compatibility:

| Route Path | Component | Description |
| :--- | :--- | :--- |
| `#/` | [Home.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Home.jsx) | Hero video scroll showcase, category pillars, sustainability proof points. |
| `#/shop` | [Shop.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Shop.jsx) | Full product catalog, multi-attribute filtering, price sorting. |
| `#/paper` | [PaperBottle.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/PaperBottle.jsx) | Dedicated showcase for Scandinavian unbleached cellulose bottles. |
| `#/glass` | [GlassBottle.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/GlassBottle.jsx) | Dedicated showcase for thermal shock-resistant borosilicate bottles. |
| `#/edible` | [EdibleCups.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/EdibleCups.jsx) | Edible grain drinkware and biscuit coffee cups. |
| `#/product/:id` | [ProductDetail.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/ProductDetail.jsx) | Interactive image zoom, size selectors, live pricing, and cart actions. |
| `#/greenscan` | [GreenScanPage.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/GreenScanPage.jsx) | Standalone GreenScan AI vision material scanner and circular alternative matcher. |
| `#/bottle-studio` | [BottleStudio.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/BottleStudio.jsx) | 3D WebGL bottle studio with Three.js rendering, finishes, caps, and stencils. |
| `#/ai-business-advisor` | [AiBusinessAdvisor.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/AiBusinessAdvisor.jsx) | 7-step founder assessment, ML feasibility, interactive profit simulator, and PDF plan export. |
| `#/greenbot` | [GreenBotPage.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/GreenBotPage.jsx) | Full-screen conversational AI shopping and material comparison interface. |
| `#/eco-advisor` | [EcoAdvisor.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/EcoAdvisor.jsx) | EPA WARM-calibrated lifecycle carbon and plastic diversion calculator. |
| `#/ai-hub` | [AiHub.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/AiHub.jsx) | Central navigation portal for the entire 5-module AI Suite. |
| `#/cart` | [Cart.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Cart.jsx) | Bag management, promo discounts, quantity adjustments, and subtotal. |
| `#/checkout` | [Checkout.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Checkout.jsx) | Address entry, delivery speed calculation, and order submission. |
| `#/order-confirmation/:id` | [OrderConfirmation.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/OrderConfirmation.jsx) | Order invoice, milestone timeline, and itemized confirmation. |
| `#/orders` / `#/track-order` | [OrderTracking.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/OrderTracking.jsx) | Live order lookup and delivery tracking status. |
| `#/about` | [About.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/About.jsx) | Brand story, regenerative forestry, and manufacturing ethics. |
| `#/contact` | [Contact.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Contact.jsx) | Customer support, enterprise partnerships, and FAQ routing. |
| `#/faq` | [Faq.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/Faq.jsx) | Comprehensive material safety, cleaning, and composting FAQ. |
| `#/privacy-terms` | [PrivacyTerms.jsx](file:///Users/varunpawar/Desktop/new%20try/greensip%2011/src/pages/PrivacyTerms.jsx) | Legal compliance, AI advisory disclaimers, and data protection policy. |

---

## 4. Backend & Microservices Architecture

### 4.1 Node.js / Express Gateway (`server/`)
* **Port**: `3001`
* **Responsibilities**:
  * Serves REST endpoints for orders, products, custom designs, and AI features.
  * Connects to local or remote MongoDB instance via Mongoose (`mongodb://127.0.0.1:27017/greensip`).
  * Enforces deterministic order pricing (`pricingService.js`) ensuring that product discounts, volume breaks, and delivery fees are calculated without client-side tampering.
  * Acts as a validated proxy forwarding vision requests to the Python FastAPI microservice with automatic resilient fallback.

### 4.2 Python AI & Computer Vision Microservice (`greenscan_ml/`)
* **Port**: `8000`
* **Framework**: FastAPI + Uvicorn + Pydantic v2
* **Loaded Engines**:
  * `preprocessor.py`: Laplacian variance convolution sharpness filter & luminance checks.
  * `container_detector.py`: Bounding-box container isolation (rejecting furniture and people).
  * `component_detector.py`: Component segmentation (body, cap, lid, label, straw).
  * `material_classifier.py`: Visual polymer classification.
  * `resin_detector.py`: SPI 1–7 resin identification code recognizer.
  * `ocr_engine.py`: Text recognition on container labels.
  * `fusion_engine.py`: Multi-modal weighted evidence fusion matrix with calibrated confidence scores.
  * `financial_engine.py`: Deterministic startup Capex allocation & unit economics.
  * `ml_models.py`: Random Forest Feasibility Classifier & Ridge Cost Regressor.
  * `pdf_generator.py`: ReportLab PDF document compilation engine.

---

## 5. Database Schema Design (MongoDB)

All schemas are declared using Mongoose with automated validation:

```mermaid
erDiagram
    PRODUCT {
        string id PK
        string name
        string material
        string category
        array sizes
        number priceFrom
        string image
    }

    ORDER {
        string orderNumber PK
        array items
        number subtotal
        number deliveryFee
        number total
        string paymentMethod
        string status
        date createdAt
    }

    FOUNDER_ASSESSMENT {
        string userId
        number budget
        array interests
        string operatingStructure
        object location
        string experience
        object additionalDetails
    }

    BUSINESS_PLAN {
        string id PK
        string title
        number budget
        string category
        string executiveSummary
        boolean isFeasible
        number feasibilityScore
        array ideas
        object modelVersions
    }

    BUSINESS_CONVERSATION {
        string planId FK
        string userId
        array messages
        object context
    }

    CUSTOM_BOTTLE_DESIGN {
        string userId
        string material
        string size
        string bodyColor
        string capColor
        string engravedText
        number finalPrice
    }

    BUSINESS_PLAN ||--o{ BUSINESS_CONVERSATION : contains
    FOUNDER_ASSESSMENT ||--o{ BUSINESS_PLAN : generates
```

---

## 6. Deep Dive into the 5 AI Platforms

### 6.1 GreenScan AI™ — Computer Vision & Material Analyzer
* **Objective**: Upload or photograph single-use packaging and receive a scientific polymer audit and matching circular alternative.
* **Pipeline Execution**:
  $$\text{Image} \xrightarrow{\text{Quality Gate}} \text{Isolation} \xrightarrow{\text{Segmentation}} \begin{bmatrix} \text{Visual CNN} \\ \text{Resin SPI} \\ \text{Label OCR} \end{bmatrix} \xrightarrow{\text{Evidence Fusion}} \text{Audit} \xrightarrow{\text{Catalog Match}} \text{1-Click Cart}$$
* **Quality Assurance & Abstention**:
  * Laplacian blur score threshold: $\sigma^2_{\text{lap}} \ge 20.0$.
  * If an image is dark, blurry, or lacks identifiable markings, the system **abstains cleanly** rather than fabricating predictions:
    > *"The image is too blurry or dark to reliably detect packaging markings. Please upload a clear, focused photograph."*

### 6.2 GreenBot AI — Conversational Shopping Assistant
* **Architecture**: Catalog-grounded RAG with calibrated intent routing.
* **Intent Classifier**:
  * `GREETING`: Zero product dumping. Greets the customer naturally.
  * `PRODUCT_SEARCH`: Grounded search over catalog with price and material filters.
  * `PRODUCT_COMPARE`: Generates multi-column comparison tables (Paper vs. Glass vs. Edible).
  * `SUSTAINABILITY_QUERY`: Pulls LCA metrics (carbon footprint, microplastic risk).
  * `ORDER_STATUS`: Direct lookup against live order numbers.
  * `OUT_OF_CATALOG`: Polite boundary response when asked about non-drinkware items (e.g. umbrellas, clothes).

### 6.3 Green Business Advisor — Financial Intelligence Engine
* **Objective**: Full-stack sustainable entrepreneurship planning grounded in exact capital constraints.
* **7-Step Wizard Assessment**:
  1. *Investment Capital*: Presets (₹5,000 to ₹5,00,000) or custom numerical amount.
  2. *Sustainable Category*: 10 selectable focus areas.
  3. *Operating Structure*: Home-based, Online/Social Commerce, B2B Distributor, Event Kiosk, Retail Store, Hybrid.
  4. *Target Market*: Country, State, City, Locality, and Target Demographics.
  5. *Operational Model*: D2C, Wholesale, Event Catering, Marketplace, Subscription.
  6. *Founder Experience*: Beginner to Experienced + available hours/day and team size.
  7. *Final Review*: Parameter verification before ML generation.
* **Capital Invariant**:
  $$\sum_{i=1}^{n} \text{Allocation}_i \equiv \text{Configured Budget}$$
* **Interactive Simulator**: Dynamic sliders for selling price and monthly sales recalculating:
  * Contribution Margin per unit: $\text{CM} = \text{Selling Price} - \text{Variable Cost}$
  * Break-Even Units (BEU): $\text{BEU} = \lceil \frac{\text{Fixed Overhead}}{\text{CM}} \rceil$
  * Net Monthly Operating Profit: $(\text{Units} \times \text{CM}) - \text{Fixed Overhead}$
  * Annualized ROI %: $\frac{\text{Net Annual Profit}}{\text{Initial Investment}} \times 100$

### 6.4 AI 3D Bottle Studio (`BottleStudio.jsx`)
* **Engine**: Procedural WebGL rendering via Three.js.
* **Features**:
  * Real-time mesh generation for kraft paper bottles, borosilicate glass carafes, and edible grain cups.
  * Material finishes: Natural Flecked, Smooth Matte, Soft-Touch Velvet, and Ribbed Texture.
  * Caps: Bamboo, Cork, Wood, Stainless Flip-Top, and Dark Walnut.
  * Canvas-backed stencil and decal projection allowing custom branding and typography.

### 6.5 Sustainability & Eco-Impact Advisor (`EcoAdvisor.jsx`)
* **Methodology**: Calibrated against the US EPA Waste Reduction Model (WARM).
* **Metrics Derived**:
  * Annual plastic bottles diverted from oceans and landfills.
  * $\text{CO}_2\text{e}$ carbon footprint avoided.
  * Water savings achieved by avoiding petroleum bottle production.
  * Tree offset equivalence.

---

## 7. Verification & Benchmark Test Results

The platform contains automated verification suites ensuring mathematical and operational integrity:

```
========================================================================
🧪 1. Comprehensive Backend & MongoDB Suite (`test_server.js`)
========================================================================
✓ Test 1: Deterministic Pricing Engine (Items, Subtotals, Delivery)
✓ Test 2: MongoDB Order Persistence & Fallback Validation
✓ Test 3: AI Feature 1 - Green Business Advisor Model Synthesis
✓ Test 4: AI Feature 2 - AI Bottle Customization Studio Concept Generator
✓ Test 5: AI Feature 3 - GreenBot Grounded Shopping Assistant
✓ Test 6: AI Feature 4 - Sustainability Advisor EPA Mathematics
✓ Test 7: AI Feature 5 - GreenScan AI Bottle & Circular Matcher
✓ Test 8: AI Bottle Artwork Generator
✓ Test 9: Material Life Cycle Analysis Comparison (Borosilicate vs. PET)
------------------------------------------------------------------------
Result: 9/9 Tests Passed (100%)

========================================================================
📊 2. AI Evaluation Benchmark Suite (`benchmark_suite.js`)
========================================================================
✓ Benchmark 1: GreenScan CV, OCR & Polymer Identification (13 assertions)
✓ Benchmark 2: Business Advisor Feasibility & Economics (13 assertions)
✓ Benchmark 3: GreenBot Intent Classification & Grounded RAG (11 assertions)
✓ Benchmark 4: Sustainability EPA WARM Mathematics (5 assertions)
✓ Benchmark 5: Material LCA Comparative Metrics (4 assertions)
✓ Benchmark 6: AI Bottle Studio Stencil Projection (3 assertions)
------------------------------------------------------------------------
Result: 50/50 Tests Passed (100%)

========================================================================
🚀 3. Part 18 Acceptance Scenarios Suite (`test_business_advisor_scenarios.js`)
========================================================================
✓ Scenario 1: ₹10,000 Home-based Beginner (Strict Budget Constraint)
✓ Scenario 2: ₹50,000 Corporate Eco-Gifting (Scaled Luxury Hamper)
✓ Scenario 3: ₹2,50,000 Regional Distributor (Wholesale Pallets & Logistics)
✓ Scenario 4: ₹5,000 Edible Drinkware (Equipment & Safety Guardrail)
✓ Scenario 5: Financial Recalculation Query ("What if I sell only 50 units?")
✓ Scenario 6: Alternative Idea Request ("Give me another business idea")
✓ Scenario 7: Target Earnings Feasibility ("Can I earn ₹50,000 per month?")
✓ Scenario 8: Binary PDF Report Generation (ReportLab Buffer Header `%PDF`)
------------------------------------------------------------------------
Result: 8/8 Tests Passed (100%)

========================================================================
🔬 4. Python Vision ML Pipeline (`evaluate_pipeline.py`)
========================================================================
✓ PASS [TC-01-PET]: 500ml Mineral Water Bottle -> PET #1 (83.8ms)
✓ PASS [TC-02-HDPE]: 1L Gym Protein Shaker -> HDPE #2 (3.5ms)
✓ PASS [TC-03-CUP]: Takeaway Cafe Latte Cup -> Composite #7 (2.8ms)
✓ PASS [TC-04-GLASS]: Borosilicate Reusable Carafe -> Glass (2.9ms)
------------------------------------------------------------------------
Result: 4/4 Passed (100.0%) in 93.1ms
```

---

## 8. Git & Deployment Status

* **GitHub Repository**: [https://github.com/VarunP9057/greensip-eco-packaging-react](https://github.com/VarunP9057/greensip-eco-packaging-react)
* **Branch**: `main`
* **Head Commit**: `1a43293`
* **Commit Message**: `feat: GreenSip 2.0 full-stack sustainable platform with GreenScan AI, GreenBot, 3D Studio, and Business Advisor`
* **Working Tree**: Clean (`331` tracked files, `.env` and `node_modules` strictly ignored).

### Active Microservice Ports:
* `http://localhost:5173`: React Frontend (Vite)
* `http://localhost:3001`: Express Backend Gateway + MongoDB
* `http://127.0.0.1:8000`: FastAPI Computer Vision & Financial ML Microservice
