import { useTheme } from '../lib/theme.jsx'
import { Crown, Search, Crosshair, Swords, Radar, ScrollText } from 'lucide-react'
const ICONS = { Crown, Search, Crosshair, Swords, Radar, ScrollText }
export function BotIcon({ bot, size = 40 }) {
  const { isDark } = useTheme()
  const c = isDark ? bot.color : bot.lc
  const I = ICONS[bot.icon]
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-xl border" style={{ width: size, height: size, borderColor: c + '66', background: c + '1f', color: c }}>
      <I size={size * 0.5} />
    </span>
  )
}
