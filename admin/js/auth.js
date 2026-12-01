/**
 * Zahra Leather Crafts — Admin Auth
 * Handles login, logout, and session guard.
 */

// ─── LOGIN PAGE LOGIC ───────────────────────────────────────────────
async function initLoginPage() {
  // If already logged in, skip to dashboard
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form      = document.getElementById('loginForm');
  const emailEl   = document.getElementById('email');
  const passEl    = document.getElementById('password');
  const errorEl   = document.getElementById('loginError');
  const btnEl     = document.getElementById('loginBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    btnEl.disabled = true;
    btnEl.textContent = 'Signing in…';

    const { error } = await supabaseClient.auth.signInWithPassword({
      email: emailEl.value.trim(),
      password: passEl.value,
    });

    if (error) {
      errorEl.textContent = '❌ ' + (error.message === 'Invalid login credentials'
        ? 'Wrong email or password. Please try again.'
        : error.message);
      btnEl.disabled = false;
      btnEl.textContent = 'Login';
    } else {
      window.location.href = 'dashboard.html';
    }
  });
}

// ─── DASHBOARD PAGE GUARD ───────────────────────────────────────────
async function guardDashboard() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  // Show logged-in email
  const emailEl = document.getElementById('adminEmail');
  if (emailEl) emailEl.textContent = session.user.email;
  return session;
}

// ─── LOGOUT ────────────────────────────────────────────────────────
async function logout() {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
}
