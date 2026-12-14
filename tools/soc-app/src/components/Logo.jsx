import { useId } from 'react'

// Original mark: a pointy-top hexagon (shield) with a geometric "P" cut out of it and a small "eye" dot in the bowl.
// A solid shape with a single counter, so it stays legible at 16px. The same path is used for favicon.svg.
export const MARK_PATH = 'M32 3 57 17.5v29L32 61 7 46.5v-29L32 3Z M22 16H35A11 11 0 0 1 35 38H29V48H22Z M34.5 23.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6Z'

export function LogoMark({ size = 36, title }) {
  const gid = 'pf-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title} className="shrink-0">
      <defs>
        <linearGradient id={gid} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" /><stop offset="1" stopColor="#0e7490" />
        </linearGradient>
      </defs>
      <path fill={'url(#' + gid + ')'} fillRule="evenodd" d={MARK_PATH} />
    </svg>
  )
}

// Lockup: mark + "Polforge" wordmark with a small spaced "VIRTUAL SOC" line. Text colours come from the theme.
export function Logo({ size = 36, tagline = false, className = '' }) {
  return (
    <span className={'flex items-center gap-2.5 ' + className}>
      <LogoMark size={size} />
      <span className="leading-none">
        <span className="block text-xl font-bold tracking-tight text-white" style={{ fontSize: size * 0.58 }}>Polforge</span>
        <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-300">Virtual SOC</span>
        {tagline && <span className="mt-2 block text-sm font-normal normal-case tracking-normal text-slate-300">Your Virtual SOC Team, Powered by AI</span>}
      </span>
    </span>
  )
}
