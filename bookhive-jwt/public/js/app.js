// public/js/app.js (ES module)

function saveTokens(data) {
  localStorage.setItem('bh_access', data.accessToken);
  localStorage.setItem('bh_refresh', data.refreshToken || '');
  localStorage.setItem('bh_user', JSON.stringify(data.user));
}

async function doLogout(e) {
  e?.preventDefault();
  try {
    const rt = localStorage.getItem('bh_refresh');
    if (rt) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: rt }),
      });
    }
  } catch {}
  localStorage.removeItem('bh_access');
  localStorage.removeItem('bh_refresh');
  localStorage.removeItem('bh_user');
  window.location.href = '/';
}

// helper to call API with refresh
export async function api(path, opts = {}) {
  const base = opts.baseUrl || '';
  const access = localStorage.getItem('bh_access');
  const refresh = localStorage.getItem('bh_refresh');
  const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
  if (access) headers['Authorization'] = 'Bearer ' + access;

  let res = await fetch(base + path, Object.assign({}, opts, { headers }));
  if (res.status === 401 && refresh) {
    const r = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (r.ok) {
      const { accessToken } = await r.json();
      localStorage.setItem('bh_access', accessToken);
      headers['Authorization'] = 'Bearer ' + accessToken;
      res = await fetch(base + path, Object.assign({}, opts, { headers }));
    }
  }
  return res;
}

document.addEventListener('DOMContentLoaded', () => {
  // ----- Auth UI toggles -----
  const user = JSON.parse(localStorage.getItem('bh_user') || 'null');
  const access = localStorage.getItem('bh_access');
  const isAuthed = !!access && !!user;

  const loginLink = document.getElementById('login-link');
  const signupLink = document.getElementById('signup-link');
  const logoutLink = document.getElementById('logout-link');
  const adminLink = document.getElementById('admin-link');
  const addBtn = document.getElementById('add-book-btn');

  if (loginLink && signupLink) {
    if (isAuthed) { loginLink.classList.add('hide'); signupLink.classList.add('hide'); }
    else { loginLink.classList.remove('hide'); signupLink.classList.remove('hide'); }
  }
  if (logoutLink) {
    logoutLink.classList.toggle('hide', !isAuthed);
    logoutLink.addEventListener('click', doLogout);
  }
  if (adminLink) adminLink.classList.toggle('hide', !(user && user.role === 'admin'));
  if (addBtn) addBtn.classList.toggle('hide', !(user && user.role === 'admin'));

  // ----- Login form -----
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(loginForm);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await res.json();
      if (!res.ok) {
        return (window.M?.toast ? M.toast({ html: data.error || 'Login failed' }) : alert(data.error || 'Login failed'));
      }
      saveTokens(data);
      window.location.href = '/dashboard';
    });
  }

  // ----- Signup form (shows array errors like duplicate email/username) -----
  const signForm = document.getElementById('signup-form');
  if (signForm) {
    signForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(signForm);
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await res.json();

      if (!res.ok) {
        const msgs = Array.isArray(data?.errors) && data.errors.length
          ? data.errors.map(er => er.msg)
          : [data?.error || 'Signup failed'];
        msgs.forEach(m => (window.M?.toast ? M.toast({ html: m }) : alert(m)));
        return;
      }
      saveTokens(data);
      window.location.href = '/dashboard';
    });
  }

  // (Optional) Theme toggle wiring if you add it later
  // const themeToggle = document.getElementById('theme-toggle');
  // ...
});
