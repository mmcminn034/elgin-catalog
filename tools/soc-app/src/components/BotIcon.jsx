import { Crown, Search, Crosshair, Swords, Radar, ScrollText } from 'lucide-react'
const ICONS = { Crown, Search, Crosshair, Swords, Radar, ScrollText }
export function BotIcon({ bot, size = 40 }) {
  const I = ICONS[bot.icon]
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-xl border" style={{ width: size, height: size, borderColor: bot.color + '66', background: bot.color + '1f', color: bot.color }}>
      <I size={size * 0.5} />
    </span>
  )
}
