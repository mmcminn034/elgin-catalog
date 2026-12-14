# Polforge Virtual SOC Demo

This is a complete working demo of the multi-tenant virtual cybersecurity SOC dashboard designed to be installed as a subdirectory (`/soc/`) on the archaeology site (unearthedfinds.com).

## Stack
- Plain static HTML, CSS, and JavaScript (no build step)
- Supabase for auth, database, and RLS (same pattern as the archaeology site)
- Designed to match the existing site’s style of global objects and CDN libraries

## Features in this demo
- Sign-in flow (email / Google) or one-click demo mode
- Company/tenant selector
- KPI cards
- Bot status for CISO, Analyst, Threat Hunter, and Red Team
- Recent alerts table
- Activity feed
- Dark professional theme matching the architecture diagram

## Setup
1. Place the contents of this folder into `/soc/` on the site.
2. Update `assets/js/config.js` with your Supabase URL and anon key (or leave DEMO_MODE: true for local sample data).
3. The Archaeology AI Catalog bot can create the necessary tables/schema and RLS policies.

## Next steps for production
- Wire real Grok API calls via a Supabase Edge Function
- Add Microsoft 365 / Defender connectors
- Implement Stripe metering
- Expand RLS policies for strict tenant isolation

Version: soc-v1.0.0
