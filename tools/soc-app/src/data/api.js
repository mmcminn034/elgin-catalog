// Data layer. In DEMO_MODE everything comes from sample.js. With DEMO_MODE = false it reads the soc_ tables
// (soc_tenants, soc_bots, soc_alerts, soc_activity) through supabase-js; RLS returns only the signed-in
// user's tenants. supabase-js is loaded lazily, so the demo build never fetches it.
import { DEMO_MODE, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../config.js'
import { TENANTS, buildAlerts, seedActivity } from './sample.js'

let client = null
async function supabase() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  }
  return client
}

export async function loadAll() {
  if (DEMO_MODE) {
    const alerts = {}, activity = []
    for (const t of TENANTS) { alerts[t.id] = buildAlerts(t.id); activity.push(...seedActivity(t.id)) }
    return { tenants: TENANTS, alerts, activity }
  }
  const sb = await supabase()
  const [{ data: tenants }, { data: rows }, { data: acts }] = await Promise.all([
    sb.from('soc_tenants').select('id, slug, name'),
    sb.from('soc_alerts').select('id, tenant_id, severity, title, source, status, created_at').order('created_at', { ascending: false }),
    sb.from('soc_activity').select('id, tenant_id, text, created_at').order('created_at', { ascending: false }).limit(100),
  ])
  // Map database rows onto the demo shape; fields the schema does not have yet stay empty.
  const bySlug = Object.fromEntries((tenants || []).map((t) => [t.id, t.slug]))
  const base = (slug) => TENANTS.find((t) => t.id === slug) || { id: slug, name: slug, initials: slug.slice(0, 2).toUpperCase(), plan: 'Pro', risk: 50, kpis: {}, prev: {}, trend: [], value: {} }
  const alerts = {}
  for (const r of rows || []) {
    const slug = bySlug[r.tenant_id]; (alerts[slug] = alerts[slug] || []).push({ id: r.id.slice(0, 8), tenantId: slug, severity: r.severity, title: r.title, source: r.source, status: r.status, assignee: 'analyst', ageMin: Math.round((Date.now() - new Date(r.created_at)) / 60000), techniques: [], entities: [], evidence: [], recs: [], timeline: [], analysis: '' })
  }
  return { tenants: (tenants || []).map((t) => ({ ...base(t.slug), name: t.name })), alerts, activity: (acts || []).map((a) => ({ id: a.id, tenantId: bySlug[a.tenant_id], bot: 'analyst', text: a.text, ts: new Date(a.created_at).getTime() })) }
}
