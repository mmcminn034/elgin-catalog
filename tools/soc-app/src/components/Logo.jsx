import mark128 from '../assets/mark-128.webp'
import mark512 from '../assets/mark-512.webp'

// ============================================================================
// BRAND MARK: Mark McMinn's original Variant 5 artwork (asymmetric hexagonal shield, neural pathways,
// forge spark), cut out of tools/soc-app/brand/variant5-original.jpg. The artwork is shown as supplied:
// never redrawn or recoloured. On dark backgrounds the navy half would disappear, so CSS (.brand-mark in
// index.css) adds a thin light rim and a soft copper glow around the image instead of changing it.
// The earlier drawn SVG mark is archived in tools/soc-app/brand/archive/.
// ============================================================================

// size: rendered px. alt: use "PolForge" when the image alone names the brand; leave empty when text sits next to it.
export function LogoMark({ size = 36, alt = '', className = '' }) {
  return <img src={mark128} width={size} height={size} alt={alt} decoding="async" draggable="false" className={'brand-mark shrink-0 select-none ' + className} />
}

// Decorative oversized mark for backgrounds. Purely visual: hidden from assistive tech, ignores pointer events.
export function BrandBackdrop({ className = '' }) {
  return (
    <div aria-hidden="true" className={'brand-backdrop pointer-events-none absolute inset-0 -z-10 overflow-hidden ' + className}>
      <img src={mark512} alt="" width="760" height="760" decoding="async" draggable="false" />
    </div>
  )
}

// Lockup: mark + "PolForge" wordmark with a small spaced "VIRTUAL SOC" line. Text colours come from the theme.
export function Logo({ size = 36, tagline = false, className = '' }) {
  return (
    <span className={'flex items-center gap-2.5 ' + className}>
      <LogoMark size={size} />
      <span className="leading-none">
        <span className="block text-xl font-bold tracking-tight text-white" style={{ fontSize: size * 0.58 }}>PolForge</span>
        <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-300">Virtual SOC</span>
        {tagline && <span className="mt-2 block text-sm font-normal normal-case tracking-normal text-slate-300">Your Virtual SOC Team, Powered by AI</span>}
      </span>
    </span>
  )
}
