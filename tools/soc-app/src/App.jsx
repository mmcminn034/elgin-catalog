import { Suspense, lazy, useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from './lib/theme.jsx'
import { StoreProvider, useStore } from './store.jsx'
import { RiskProvider } from './risks-store.jsx'
import RiskDrawer from './components/RiskDrawer.jsx'
import RiskDialog from './components/RiskDialog.jsx'
import Layout from './components/Layout.jsx'
import AlertDrawer from './components/AlertDrawer.jsx'
import BotChat from './components/BotChat.jsx'
import Login from './pages/Login.jsx'
import { Skeleton } from './components/ui.jsx'

// Pages are code-split; each one loads when its route is first opened.
const Overview = lazy(() => import('./pages/Overview.jsx'))
const Alerts = lazy(() => import('./pages/Alerts.jsx'))
const Bots = lazy(() => import('./pages/Bots.jsx'))
const Activity = lazy(() => import('./pages/Activity.jsx'))
const Coverage = lazy(() => import('./pages/Coverage.jsx'))
const Value = lazy(() => import('./pages/Value.jsx'))
const Risks = lazy(() => import('./pages/Risks.jsx'))
const Templates = lazy(() => import('./pages/Templates.jsx'))

const TITLES = { '/overview': 'Overview', '/alerts': 'Alerts', '/bots': 'Bot Team', '/activity': 'Activity', '/coverage': 'ATT&CK Coverage', '/risks': 'Risk Register', '/templates': 'Templates', '/value': 'Value & Plans' }
const BASE_TITLE = 'PolForge Virtual SOC — Your Virtual SOC Team, Powered by AI'
function Title() {
  const { pathname } = useLocation()
  useEffect(() => { document.title = (TITLES[pathname] ? TITLES[pathname] + ' · ' : '') + BASE_TITLE }, [pathname])
  return null
}
const PageFallback = () => <div role="status" aria-label="Loading page" className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-32" /><Skeleton className="h-64" /></div>

function Shell() {
  const { signedIn } = useStore()
  useEffect(() => { if (!signedIn) document.title = 'Sign in · ' + BASE_TITLE }, [signedIn])
  if (!signedIn) return <Login />
  return (
    <Layout>
      <Title />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/bots" element={<Bots />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/coverage" element={<Coverage />} />
          <Route path="/risks" element={<Risks />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/value" element={<Value />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </Suspense>
      <AlertDrawer />
      <RiskDrawer />
      <RiskDialog />
      <BotChat />
    </Layout>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <StoreProvider><RiskProvider><Shell /></RiskProvider></StoreProvider>
        </HashRouter>
      </MotionConfig>
    </ThemeProvider>
  )
}
