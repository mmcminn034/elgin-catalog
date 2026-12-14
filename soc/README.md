# Polforge Virtual SOC — demo (soc-v2.0.0)

"Your Virtual SOC Team, Powered by AI". An interactive demo with sample data and simulated agent responses, served at https://unearthedfinds.com/soc/.
AI agents provide recommendations. Human approval is required for all actions.

## What is in this folder
- `index.html`, `favicon.svg`, `assets/`: the static build output (generated; do not edit by hand).
- `supabase/`: the multi-tenant schema for the `soc_` tables (`001_soc_schema.sql`, its down script, and an RLS isolation test).

## Stack
- Vite 8, React 19, Tailwind CSS 4, React Router 7 (HashRouter), Recharts 3, Framer Motion 12, lucide-react icons.
- Fonts are self-hosted (@fontsource Inter and JetBrains Mono). Nothing is loaded from a third-party CDN at runtime.
- The source code is in `tools/soc-app/` (kept out of search results by robots.txt).

## Rebuild and install
```sh
cd tools/soc-app && npm ci && npm run build
cd ../.. && rm -rf soc/assets soc/index.html soc/favicon.svg && cp -r tools/soc-app/dist/* soc/
```
Vite is configured with `base: '/soc/'`, so asset URLs are `/soc/assets/<name>-<hash>.js|css`. Keep `soc/supabase/` and this README.

## Routing
Hash routing means GitHub Pages needs no rewrites: `/soc/#/overview`, `#/alerts`, `#/bots`, `#/activity`, `#/coverage`, `#/value`.
The main site's service worker (`/sw.js`) ignores everything under `/soc/`.

## Views
- **Customer view (default).** One company (Acme Corp), with no tenant switcher.
- **Owner view.** A tenant switcher (Acme Corp, Globex Inc, Initech, and "All tenants (MSSP view)").
- **Switching.** Use `?view=owner` or `?view=customer`, either before the hash (`/soc/?view=owner#/overview`) or inside it (`/soc/#/overview?view=owner`), or use the small "Demo: Customer | Owner" toggle in the footer. The choice is kept in sessionStorage for the browser tab.

## Data layer
`src/config.js` has `DEMO_MODE = true` (sample data in `src/data/`). With `DEMO_MODE = false`, `src/data/api.js` reads the `soc_` tables through supabase-js (loaded lazily) using only the public project URL and publishable key. Row-level security limits each user to their own tenants. Never put a service-role key in the front end.

## Honesty notes
All alerts, KPIs, value figures and bot answers are sample data or canned, simulated responses. No AI model is called in the demo. Value figures are labeled illustrative. Plans show no prices ("Contact Polforge LLC for pricing").
