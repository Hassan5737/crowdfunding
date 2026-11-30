import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { NetworkBanner } from './components/wallet/NetworkBanner'
import { ActivityPage } from './pages/Activity'
import { CampaignDetailPage } from './pages/CampaignDetail'
import { CampaignsPage } from './pages/Campaigns'
import { CreatePage } from './pages/Create'
import { LandingPage } from './pages/Landing'
import { NotFoundPage } from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a
        href="#main"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-ink-950 transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <NetworkBanner />
        <main id="main" className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
