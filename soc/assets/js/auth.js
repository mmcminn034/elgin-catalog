// Authentication handling
window.SOC = window.SOC || {};

SOC.currentUser = null;
SOC.currentTenant = null;

SOC.initAuth = async function() {
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const emailLogin = document.getElementById('email-login');
  const googleLogin = document.getElementById('google-login');

  if (SOC_CONFIG.DEMO_MODE) {
    // Demo login simulation
    emailLogin.addEventListener('click', () => SOC.demoLogin());
    googleLogin.addEventListener('click', () => SOC.demoLogin());
    return;
  }

  if (!SOC.supabase) return;

  const { data: { session } } = await SOC.supabase.auth.getSession();
  if (session) SOC.onAuthChange(session.user);

  SOC.supabase.auth.onAuthStateChange((event, session) => {
    if (session) SOC.onAuthChange(session.user);
    else SOC.onSignOut();
  });

  emailLogin.addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const { error } = await SOC.supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
  });

  googleLogin.addEventListener('click', async () => {
    await SOC.supabase.auth.signInWithOAuth({ provider: 'google' });
  });

  logoutBtn.addEventListener('click', () => SOC.supabase.auth.signOut());
};

SOC.demoLogin = function() {
  SOC.currentUser = { email: 'demo@polforge.local', id: 'demo-user' };
  SOC.onAuthChange(SOC.currentUser);
};

SOC.onAuthChange = function(user) {
  SOC.currentUser = user;
  document.getElementById('login-view').style.display = 'none';
  document.getElementById('dashboard-view').style.display = 'block';
  document.getElementById('login-btn').style.display = 'none';
  document.getElementById('logout-btn').style.display = 'inline-block';
  document.getElementById('user-info').textContent = user.email || 'Demo User';
  document.getElementById('tenant-select').style.display = 'inline-block';

  // Load sample tenants
  const select = document.getElementById('tenant-select');
  select.innerHTML = '<option value="acme">Acme Corp</option><option value="globex">Globex Inc</option><option value="initech">Initech</option>';
  select.addEventListener('change', (e) => {
    SOC.currentTenant = e.target.value;
    SOC.loadDashboard();
  });
  SOC.currentTenant = 'acme';
  SOC.loadDashboard();
};

SOC.onSignOut = function() {
  SOC.currentUser = null;
  document.getElementById('login-view').style.display = 'block';
  document.getElementById('dashboard-view').style.display = 'none';
  document.getElementById('login-btn').style.display = 'inline-block';
  document.getElementById('logout-btn').style.display = 'none';
  document.getElementById('user-info').textContent = '';
  document.getElementById('tenant-select').style.display = 'none';
};
