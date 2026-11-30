import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ErrorBoundary } from './components/ErrorBoundary'
import { NetworkBanner } from './components/wallet/NetworkBanner'
import { Skeleton } from './components/ui/Skeleton'

const LandingPage = lazy(() => import('./pages/Landing').then((module) => ({ default: module.LandingPage })))
const CampaignsPage = lazy(() => import('./pages/Campaigns').then((module) => ({ default: module.CampaignsPage })))
const CampaignDetailPage = lazy(() =>
  import('./pages/CampaignDetail').then((module) => ({ default: module.CampaignDetailPage })),
)
const CreatePage = lazy(() => import('./pages/Create').then((module) => ({ default: module.CreatePage })))
const ActivityPage = lazy(() => import('./pages/Activity').then((module) => ({ default: module.ActivityPage })))
const NotFoundPage = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFoundPage })))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-12 sm:px-8" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-md" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  const reduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        {...(reduced ? {} : { exit: { opacity: 0, y: -6 } })}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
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
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AnimatedRoutes />
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
