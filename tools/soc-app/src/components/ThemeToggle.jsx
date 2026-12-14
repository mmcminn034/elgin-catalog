import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../lib/theme.jsx'

// Labeled toggle button (aria-pressed = dark mode on). The choice is saved in localStorage by ThemeProvider.
export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme()
  return (
    <button type="button" onClick={toggle} aria-pressed={isDark} aria-label="Dark mode" title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={'inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-100 transition-colors hover:bg-white/10 ' + className}>
      {isDark ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
    </button>
  )
}
