# PolForge Virtual SOC (soc-v2.3.0)

"Your Virtual SOC Team, Powered by AI". An interactive demo of PolForge LLC's virtual SOC, built on sample data and simulated agent responses. Served at https://unearthedfinds.com/soc/.
AI agents provide recommendations. Human approval is required for all actions.

## Layout
- `src/`: application source (React pages, components, sample data, themes).
- `public/`: favicon and logo files copied as-is into the build.
- `brand/`: master logo files for the Variant 5 mark (asymmetric hexagonal shield, flowing neural pathways, offset forge spark): `mark-dark.svg`, `mark-light.svg`, simplified `mark-small-*.svg`, `favicon.svg`, lockups with outlined "PolForge" / "VIRTUAL SOC" text, and 512px PNG renders. In `public/`: `favicon.ico` (16/32/48), `apple-touch-icon.png` (180px) and `icon-512.png`. To swap in a different mark, replace these files and the four artwork strings in `src/components/Logo.jsx` (the single component that draws the mark in the app).
- `supabase/`: the multi-tenant schema for the `soc_` tables (`001_soc_schema.sql`, its down script, and an RLS isolation test). These files are not served from the site.
- `dist/`: build output (generated, not committed).

## Build and install
```sh
cd tools/soc-app && npm ci && npm run build
cd ../.. && rm -rf soc && mkdir soc && cp -r tools/soc-app/dist/* soc/
```
The build uses `base: '/soc/'`, so asset URLs are `/soc/assets/<name>-<hash>.js|css`. Only the build output belongs in `soc/`; keep this README and `supabase/` here in `tools/soc-app/`.
Fonts are self-hosted. Nothing is loaded from a third-party CDN at runtime.

## Routing
Hash routing means GitHub Pages needs no rewrites: `/soc/#/overview`, `#/alerts`, `#/bots`, `#/activity`, `#/coverage`, `#/value`.
The main site's service worker (`/sw.js`) ignores everything under `/soc/`.

## Views
- **Customer view (default).** One company (Acme Corp), with no tenant switcher.
- **Owner view.** A tenant switcher (Acme Corp, Globex Inc, Initech, and "All tenants (MSSP view)").
- **Switching.** Use `?view=owner` or `?view=customer`, either before the hash (`/soc/?view=owner#/overview`) or inside it (`/soc/#/overview?view=owner`), or use the "Demo: Customer | Owner" toggle in the footer. The choice is kept in sessionStorage for the browser tab.

## Theme
Light and dark themes. The header toggle saves the choice in localStorage (`polforge.theme`); with no saved choice the browser's color-scheme preference is used, then dark. An inline script in `index.html` applies the class before the app loads to avoid a flash.

## Contact link
`src/config.js` has `CONTACT_URL`. Leave it empty to show the in-app "Request a demo" panel (collects nothing). Set it to a real `mailto:` or `https:` address to turn every "Contact PolForge" button into a link.

## Data layer
`src/config.js` has `DEMO_MODE = true` (sample data in `src/data/`). With `DEMO_MODE = false`, `src/data/api.js` reads the `soc_` tables through supabase-js (loaded lazily) using only the public project URL and publishable key. Row-level security limits each user to their own tenants. Never put a service-role key in the front end.

## Honesty notes
All alerts, KPIs, value figures and bot answers are sample data or canned, simulated responses. No AI model is called in the demo. Value figures are labeled illustrative. Plans show no prices ("Contact PolForge LLC for pricing").
