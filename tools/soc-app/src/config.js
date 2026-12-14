// Data-layer switch. DEMO_MODE (default true) uses the built-in sample data in src/data/sample.js.
// Set DEMO_MODE to false to read the soc_ tables in Supabase through src/data/api.js.
// Only the PUBLIC project URL and PUBLISHABLE key belong here; never a service-role key.
export const DEMO_MODE = true
export const SUPABASE_URL = 'https://qqllbazrwfebpnqhdwox.supabase.co'
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_AgbAHVD0pUYDrXpdgjTFig_yQmSOPpr'
export const APP_VERSION = 'soc-v2.4.0'

// Where "Contact PolForge" buttons go. Leave empty until PolForge LLC supplies a real contact link
// (for example 'mailto:<address>' or an https:// page). While empty, the buttons open the in-app
// "Request a demo" panel, which collects nothing.
export const CONTACT_URL = ''
