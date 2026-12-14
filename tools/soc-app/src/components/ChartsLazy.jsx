import { lazy, Suspense } from 'react'
import { Skeleton } from './ui.jsx'

// Recharts is loaded on demand (code-split) so the first screen stays small.
const T = lazy(() => import('./Charts.jsx').then((m) => ({ default: m.TrendChart })))
const D = lazy(() => import('./Charts.jsx').then((m) => ({ default: m.SeverityDonut })))
const B = lazy(() => import('./Charts.jsx').then((m) => ({ default: m.TacticBars })))
const fb = (h) => <div role="status" aria-label="Loading chart"><Skeleton className={h} /></div>
export const TrendChart = (p) => <Suspense fallback={fb('h-64')}><T {...p} /></Suspense>
export const SeverityDonut = (p) => <Suspense fallback={fb('h-44')}><D {...p} /></Suspense>
export const TacticBars = (p) => <Suspense fallback={fb('h-72')}><B {...p} /></Suspense>
