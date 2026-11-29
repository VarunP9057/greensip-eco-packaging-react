import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { OrdersProvider } from './context/OrdersContext.jsx'
import { GreenBotProvider } from './context/GreenBotContext.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import GreenBot from './components/greenbot/GreenBot.jsx'

// All 20 Pages
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import PaperBottle from './pages/PaperBottle.jsx'
import GlassBottle from './pages/GlassBottle.jsx'
import EdibleCups from './pages/EdibleCups.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Search from './pages/Search.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderConfirmation from './pages/OrderConfirmation.jsx'
import OrderTracking from './pages/OrderTracking.jsx'
import AiHub from './pages/AiHub.jsx'
import GreenScanPage from './pages/GreenScanPage.jsx'
import AiBusinessAdvisor from './pages/AiBusinessAdvisor.jsx'
import BottleStudio from './pages/BottleStudio.jsx'
import GreenBotPage from './pages/GreenBotPage.jsx'
import EcoAdvisor from './pages/EcoAdvisor.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Faq from './pages/Faq.jsx'
import PrivacyTerms from './pages/PrivacyTerms.jsx'

// Theme hook for category page backgrounds
function Theme() {
  const { pathname } = useLocation()
  useEffect(() => {
    let t = 'home'
    if (pathname.startsWith('/glass')) t = 'glass'
    else if (pathname.startsWith('/paper')) t = 'paper'
    else if (pathname.startsWith('/edible')) t = 'edible'
    else if (pathname.startsWith('/ai-') || pathname.startsWith('/bottle-') || pathname.startsWith('/greenbot') || pathname.startsWith('/eco-') || pathname.startsWith('/greenscan') || pathname.startsWith('/scanner')) t = 'ai'
    document.body.dataset.theme = t
  }, [pathname])
  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <OrdersProvider>
        <GreenBotProvider>
          <ScrollToTop />
          <Theme />
          <Navbar />
          <main>
            <Routes>
            {/* 1. Home */}
            <Route path="/" element={<Home />} />

            {/* 2. Shop All */}
            <Route path="/shop" element={<Shop />} />

            {/* 3. Paper Essentials */}
            <Route path="/paper" element={<PaperBottle />} />

            {/* 4. Glass Essentials */}
            <Route path="/glass" element={<GlassBottle />} />

            {/* 5. Edible Essentials */}
            <Route path="/edible" element={<EdibleCups />} />

            {/* 6. Individual Product Details */}
            <Route path="/product/:id" element={<ProductDetail />} />

            {/* 7. Search */}
            <Route path="/search" element={<Search />} />

            {/* 8. Shopping Cart */}
            <Route path="/cart" element={<Cart />} />

            {/* 9. Checkout */}
            <Route path="/checkout" element={<Checkout />} />

            {/* 10. Order Confirmation */}
            <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />

            {/* 11. My Orders / Order Tracking */}
            <Route path="/orders" element={<OrderTracking />} />
            <Route path="/track-order" element={<OrderTracking />} />

            {/* 12. GreenSip AI Hub */}
            <Route path="/ai-hub" element={<AiHub />} />
            <Route path="/greenscan" element={<GreenScanPage />} />
            <Route path="/ai-scanner" element={<GreenScanPage />} />
            <Route path="/scanner" element={<GreenScanPage />} />

            {/* 13. AI Business Advisor */}
            <Route path="/ai-business-advisor" element={<AiBusinessAdvisor />} />

            {/* 14. AI Bottle Customization Studio */}
            <Route path="/bottle-studio" element={<BottleStudio />} />

            {/* 15. GreenBot AI Shopping Assistant */}
            <Route path="/greenbot" element={<GreenBotPage />} />

            {/* 16. Sustainability & Eco-Impact Advisor */}
            <Route path="/eco-advisor" element={<EcoAdvisor />} />

            {/* 17. About Us */}
            <Route path="/about" element={<About />} />

            {/* 18. Contact */}
            <Route path="/contact" element={<Contact />} />

            {/* 19. FAQ */}
            <Route path="/faq" element={<Faq />} />

            {/* 20. Privacy Policy and Terms */}
            <Route path="/privacy-terms" element={<PrivacyTerms />} />
            <Route path="/terms" element={<PrivacyTerms />} />
            <Route path="/privacy" element={<PrivacyTerms />} />

            {/* Fallback */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <GreenBot />
        <Footer />
        </GreenBotProvider>
      </OrdersProvider>
    </HashRouter>
  )
}
