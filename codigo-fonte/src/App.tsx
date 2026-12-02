import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnnouncementBar, MobileActionBar, SiteFooter, SiteHeader } from './components/layout/SiteChrome'
import { Intro } from './components/brand/Intro'
import { ChatProvider } from './features/chat/ChatContext'
import { ChatWidget } from './features/chat/ChatWidget'
import { usePrefersReducedMotion } from './hooks'
import Home from './pages/Home'

const ModalityPage = lazy(() => import('./pages/ModalityPage'))
const Enroll = lazy(() => import('./pages/Enroll'))
const Privacy = lazy(() => import('./pages/Privacy'))
const NotFound = lazy(() => import('./pages/NotFound'))
const HubApp = lazy(() => import('./pages/hub/HubApp'))
const AdminApp = lazy(() => import('./pages/admin/AdminApp'))

const initialPath = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '').split('?')[0] || '/' : '/'

function PageFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status">
      <span className="h-1 w-24 overflow-hidden rounded-full bg-line">
        <span className="block h-full w-1/2 animate-pulse bg-flare" />
      </span>
      <span className="sr-only">Carregando…</span>
    </div>
  )
}

function SiteLayout() {
  const outlet = useOutlet()
  const location = useLocation()
  const reduce = usePrefersReducedMotion()

  useEffect(() => {
    const st = location.state as { scrollTo?: string } | null
    if (!st?.scrollTo) window.scrollTo(0, 0)
    const t = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(t)
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <a href="#conteudo" className="skip-link" onClick={(e) => (e.preventDefault(), document.getElementById('conteudo')?.focus())}>
        Pular para o conteúdo
      </a>
      {initialPath === '/' && <Intro />}
      <AnnouncementBar />
      <SiteHeader />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          id="conteudo"
          tabIndex={-1}
          className="outline-none"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <Suspense fallback={<PageFallback />}>{outlet}</Suspense>
        </motion.main>
      </AnimatePresence>
      {/* cortina vermelha de transição */}
      {!reduce && (
        <AnimatePresence>
          <motion.div
            key={location.pathname}
            aria-hidden
            className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-gradient-to-r from-ember to-flare"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
      )}
      <SiteFooter />
      <MobileActionBar />
    </>
  )
}

export default function App() {
  return (
    <ChatProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="modalidades/:slug" element={<ModalityPage />} />
          <Route path="matricula" element={<Enroll />} />
          <Route path="privacidade" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="hub/*"
          element={
            <Suspense fallback={<PageFallback />}>
              <HubApp />
            </Suspense>
          }
        />
        <Route
          path="admin/*"
          element={
            <Suspense fallback={<PageFallback />}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
      <ChatWidget />
    </ChatProvider>
  )
}
