// Main app bootstrap
window.SOC = window.SOC || {};

document.addEventListener('DOMContentLoaded', async () => {
  SOC.initSupabase();
  await SOC.initAuth();

  // Logout button always available
  document.getElementById('logout-btn').addEventListener('click', () => {
    if (SOC.supabase) {
      SOC.supabase.auth.signOut();
    } else {
      SOC.onSignOut();
    }
  });
});
