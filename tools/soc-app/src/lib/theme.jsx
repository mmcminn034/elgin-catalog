import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Theme: saved choice (localStorage) > prefers-color-scheme > dark. index.html sets the class before React loads (no flash).
const KEY = 'polforge.theme'
const Ctx = createContext(null)
export const useTheme = () => useContext(Ctx)

function saved() { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null } catch (e) { return null } }
function system() { return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark' }
function apply(t) {
  const r = document.documentElement
  r.classList.remove('light', 'dark'); r.classList.add(t); r.style.colorScheme = t
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'light' ? '#f8fafc' : '#020617')
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => saved() || system())
  useEffect(() => { apply(theme) }, [theme])
  useEffect(() => {
    const q = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null
    if (!q) return
    const f = () => { if (!saved()) setThemeState(system()) }
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [])
  const setTheme = useCallback((t) => { try { localStorage.setItem(KEY, t) } catch (e) { /* storage blocked */ } setThemeState(t) }, [])
  const value = useMemo(() => ({ theme, isDark: theme === 'dark', setTheme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') }), [theme, setTheme])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Chart / graphic colours per theme (hex, because SVG attributes cannot read Tailwind classes)
export function useChartColors() {
  const { isDark } = useTheme()
  return isDark
    ? { sev: { critical: '#f87171', high: '#fb923c', medium: '#fbbf24', low: '#34d399' }, axis: '#cbd5e1', grid: 'rgba(255,255,255,.08)', tipBg: '#0f172a', tipBorder: 'rgba(255,255,255,.15)', tipText: '#e2e8f0', accent: '#22d3ee', empty: '#334155', cursor: 'rgba(34,211,238,.06)' }
    : { sev: { critical: '#dc2626', high: '#ea580c', medium: '#d97706', low: '#059669' }, axis: '#334155', grid: 'rgba(15,23,42,.10)', tipBg: '#ffffff', tipBorder: 'rgba(15,23,42,.2)', tipText: '#0f172a', accent: '#0e7490', empty: '#cbd5e1', cursor: 'rgba(14,116,144,.08)' }
}
