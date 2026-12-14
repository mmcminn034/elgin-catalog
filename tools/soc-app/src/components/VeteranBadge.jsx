// Original badge: a ribbon with a star. Not an official seal or government insignia.
export function VeteranMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="shrink-0">
      <path d="M9 17.5 6.5 30l5-2.6 2.3 2.6 2-7.2" fill="#b91c1c" />
      <path d="M23 17.5 25.5 30l-5-2.6-2.3 2.6-2-7.2" fill="#1d4ed8" />
      <circle cx="16" cy="12.5" r="10" fill="#0e7490" />
      <circle cx="16" cy="12.5" r="8" fill="none" stroke="#f8fafc" strokeWidth="1.2" strokeDasharray="1.6 1.6" />
      <path d="M16 7.2l1.62 3.28 3.62.53-2.62 2.55.62 3.6L16 15.46l-3.24 1.7.62-3.6-2.62-2.55 3.62-.53z" fill="#f8fafc" />
    </svg>
  )
}

export default function VeteranBadge({ className = '', size = 'md' }) {
  const big = size === 'lg'
  return (
    <span className={'inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 font-semibold text-cyan-100 ' + (big ? 'px-4 py-1.5 text-base ' : 'px-3 py-1 text-sm ') + className}>
      <VeteranMark size={big ? 26 : 20} />Veteran-Owned Company
    </span>
  )
}
