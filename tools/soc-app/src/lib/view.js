// Customer view (default): one company, no tenant switcher. Owner view: tenant switcher + "All tenants" MSSP view.
// Set with ?view=owner or ?view=customer, either before the hash (/soc/?view=owner#/overview)
// or inside it (/soc/#/overview?view=owner). The choice is kept in sessionStorage.
const KEY = 'polforge.view'
export function readViewFromUrl() {
  const fromSearch = new URLSearchParams(window.location.search).get('view')
  const h = window.location.hash
  const fromHash = h.includes('?') ? new URLSearchParams(h.slice(h.indexOf('?') + 1)).get('view') : null
  const v = fromHash || fromSearch
  return v === 'owner' || v === 'customer' ? v : null
}
export function initialView() {
  const v = readViewFromUrl()
  if (v) { try { sessionStorage.setItem(KEY, v) } catch (e) { /* storage blocked */ } return v }
  try { return sessionStorage.getItem(KEY) === 'owner' ? 'owner' : 'customer' } catch (e) { return 'customer' }
}
export function saveView(v) {
  try { sessionStorage.setItem(KEY, v) } catch (e) { /* storage blocked */ }
  // drop a ?view= from the URL so a reload keeps the toggled choice
  const u = new URL(window.location.href)
  let changed = false
  if (u.searchParams.has('view')) { u.searchParams.delete('view'); changed = true }
  if (u.hash.includes('?')) {
    const [path, qs] = u.hash.split('?'); const sp = new URLSearchParams(qs)
    if (sp.has('view')) { sp.delete('view'); u.hash = path + (sp.toString() ? '?' + sp : ''); changed = true }
  }
  if (changed) window.history.replaceState(window.history.state, '', u.toString())
}
