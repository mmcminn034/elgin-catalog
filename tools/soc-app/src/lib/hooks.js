import { useEffect, useRef, useState } from 'react'

export function useReducedMotion() {
  const q = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
  const [reduced, setReduced] = useState(q ? q.matches : false)
  useEffect(() => {
    if (!q) return
    const f = (e) => setReduced(e.matches)
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [])
  return reduced
}

export function useCountUp(target, ms = 900) {
  const reduced = useReducedMotion()
  const [v, setV] = useState(reduced ? target : 0)
  const from = useRef(0)
  useEffect(() => {
    if (reduced) { setV(target); return }
    let raf; const start = performance.now(); const a = from.current
    const step = (now) => {
      const p = Math.min(1, (now - start) / ms); const e = 1 - Math.pow(1 - p, 3)
      setV(a + (target - a) * e)
      if (p < 1) raf = requestAnimationFrame(step); else from.current = target
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, reduced])
  return v
}

// Focus trap + Escape for dialogs; restores focus to the opener on close.
const dialogStack = []
export function useDialog(open, onClose) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    const id = {}
    dialogStack.push(id)
    const node = ref.current
    const sel = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    const first = () => node && node.querySelector('[data-autofocus]') || (node && node.querySelector(sel))
    setTimeout(() => { const f = first(); if (f) f.focus() }, 30)
    const onKey = (e) => {
      if (dialogStack[dialogStack.length - 1] !== id) return // only the top-most dialog reacts
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab' && node) {
        const els = [...node.querySelectorAll(sel)].filter((el) => el.offsetParent !== null)
        if (!els.length) return
        const a = els[0], b = els[els.length - 1]
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus() }
        else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { const i = dialogStack.indexOf(id); if (i >= 0) dialogStack.splice(i, 1); document.removeEventListener('keydown', onKey); if (opener && opener.focus) opener.focus() }
  }, [open])
  return ref
}

export const fmtAge = (m) => (m < 60 ? Math.round(m) + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd')
