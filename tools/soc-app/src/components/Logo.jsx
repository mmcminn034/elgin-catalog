import { useId } from 'react'

export function LogoMark({ size = 36, title }) {
  const gid = 'pf-g-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={gid} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" /><stop offset="1" stopColor="#0891b2" />
        </linearGradient>
      </defs>
      <path d="M32 3 57 17.5v29L32 61 7 46.5v-29L32 3Z" fill="#020617" stroke={'url(#' + gid + ')'} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M24 46V18h10.5a8.5 8.5 0 0 1 0 17H24" stroke={'url(#' + gid + ')'} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 26.5h7M24 46h-6" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" opacity=".85" />
      <circle cx="51.5" cy="26.5" r="2.6" fill="#22d3ee" />
      <circle cx="16" cy="46" r="2.6" fill="#22d3ee" />
      <circle cx="34.5" cy="26.5" r="2.2" fill="#67e8f9" />
    </svg>
  )
}

export function Logo({ compact = false, size = 36 }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark size={size} />
      <span className="leading-tight">
        <span className="block text-lg font-semibold tracking-tight text-white">Polforge <span className="text-cyan-300">Virtual SOC</span></span>
        {!compact && <span className="block text-sm text-slate-300">Your Virtual SOC Team, Powered by AI</span>}
      </span>
    </span>
  )
}
