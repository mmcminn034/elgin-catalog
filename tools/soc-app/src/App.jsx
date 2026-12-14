import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { StoreProvider, useStore } from './store.jsx'
import Layout from './components/Layout.jsx'
import AlertDrawer from './components/AlertDrawer.jsx'
import BotChat from './components/BotChat.jsx'
import Login from './pages/Login.jsx'
import Overview from './pages/Overview.jsx'
import Alerts from './pages/Alerts.jsx'
import Bots from './pages/Bots.jsx'
import Activity from './pages/Activity.jsx'
import Coverage from './pages/Coverage.jsx'
import Value from './pages/Value.jsx'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const TITLES = { '/overview': 'Overview', '/alerts': 'Alerts', '/bots': 'Bot Team', '/activity': 'Activity', '/coverage': 'ATT&CK Coverage', '/value': 'Value & Plans' }
function Title() {
  const { pathname } = useLocation()
  useEffect(() => { document.title = (TITLES[pathname] ? TITLES[pathname] + ' · ' : '') + 'Polforge Virtual SOC — Your Virtual SOC Team, Powered by AI' }, [pathname])
  return null
}

function Shell() {
  const { signedIn } = useStore()
  if (!signedIn) return <Login />
  return (
    <Layout>
      <Title />
      <Routes>
        <Route path="/" element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/bots" element={<Bots />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/coverage" element={<Coverage />} />
        <Route path="/value" element={<Value />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Routes>
      <AlertDrawer />
      <BotChat />
    </Layout>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <StoreProvider><Shell /></StoreProvider>
      </HashRouter>
    </MotionConfig>
  )
}
