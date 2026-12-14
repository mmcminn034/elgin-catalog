// Supabase client initialization
window.SOC = window.SOC || {};

SOC.supabase = null;

SOC.initSupabase = function() {
  if (SOC_CONFIG.DEMO_MODE || !SOC_CONFIG.SUPABASE_URL || SOC_CONFIG.SUPABASE_URL.includes('YOUR_PROJECT')) {
    console.log('Running in DEMO_MODE — using local sample data');
    return null;
  }
  SOC.supabase = supabase.createClient(SOC_CONFIG.SUPABASE_URL, SOC_CONFIG.SUPABASE_ANON_KEY);
  return SOC.supabase;
};
