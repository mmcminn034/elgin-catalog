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
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'light' ? '#f7f7f5' : '#0f1115')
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
    ? { sev: { critical: '#f87171', high: '#fb923c', medium: '#facc15', low: '#34d399' }, axis: '#c3c7ce', grid: 'rgba(255,255,255,.08)', tipBg: '#1a1d23', tipBorder: 'rgba(255,255,255,.15)', tipText: '#e4e6ea', accent: '#e0a15a', empty: '#343841', cursor: 'rgba(224,161,90,.07)' }
    : { sev: { critical: '#dc2626', high: '#ea580c', medium: '#a16207', low: '#059669' }, axis: '#334155', grid: 'rgba(15,23,42,.10)', tipBg: '#ffffff', tipBorder: 'rgba(15,23,42,.2)', tipText: '#0f172a', accent: '#9a5b1e', empty: '#d6d3cd', cursor: 'rgba(154,91,30,.08)' }
}
