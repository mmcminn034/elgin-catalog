// Original badge: a small ribbon with a star. Not an official seal or government insignia.
// Deliberately quiet: neutral chip, thin accent border, muted ribbon colours.
export function VeteranMark({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="shrink-0">
      <path d="M9 17.5 6.5 30l5-2.6 2.3 2.6 2-7.2" fill="#8a8f99" />
      <path d="M23 17.5 25.5 30l-5-2.6-2.3 2.6-2-7.2" fill="#6b717c" />
      <circle cx="16" cy="12.5" r="10" fill="#9a5b1e" />
      <path d="M16 7.2l1.62 3.28 3.62.53-2.62 2.55.62 3.6L16 15.46l-3.24 1.7.62-3.6-2.62-2.55 3.62-.53z" fill="#f8fafc" />
    </svg>
  )
}

export default function VeteranBadge({ className = '', size = 'md' }) {
  const big = size === 'lg'
  return (
    <span className={'inline-flex items-center gap-1.5 rounded-full border border-accent-400/45 bg-white/[0.04] font-medium text-slate-200 ' + (big ? 'px-3 py-1 text-sm ' : 'px-2.5 py-0.5 text-[13px] ') + className}>
      <VeteranMark size={big ? 18 : 15} />Veteran-Owned Company
    </span>
  )
}
