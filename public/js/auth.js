// AUTH AND POST BY PATIL DEVYANI 
(() => {
  const authModal = document.getElementById('auth-modal');
  const closeAuthModal = document.getElementById('close-auth-modal');
  const openLoginBtn = document.getElementById('open-login-btn');
  const openRegisterBtn = document.getElementById('open-register-btn');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const authButtons = document.getElementById('auth-buttons');
  const userMenu = document.getElementById('user-menu');
  const userGreeting = document.getElementById('user-greeting');
  const logoutBtn = document.getElementById('logout-btn');
  const myPostsBtn = document.getElementById('my-posts-btn');

  let showingMine = false;

  window.showToast = (message, type = 'info') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  };

  function getToken() {
    return localStorage.getItem('findit_token');
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('findit_user') || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(token, user) {
    localStorage.setItem('findit_token', token);
    localStorage.setItem('findit_user', JSON.stringify(user));
    updateAuthUI();
  }

  function clearSession() {
    localStorage.removeItem('findit_token');
    localStorage.removeItem('findit_user');
    showingMine = false;
    if (window.FindItFeed) window.FindItFeed.toggleMine(false);
    updateAuthUI();
  }

  function updateAuthUI() {
    const user = getUser();
    if (user) {
      authButtons.classList.add('hidden');
      userMenu.classList.remove('hidden');
      userGreeting.textContent = `Hi, ${user.name.split(' ')[0]}`;
    } else {
      authButtons.classList.remove('hidden');
      userMenu.classList.add('hidden');
    }
  }

  function switchAuthTab(mode) {
    if (mode === 'login') {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      loginForm.classList.remove('hidden');
      registerForm.classList.add('hidden');
    } else {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      registerForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
    }
  }

  function openAuthModal(mode = 'login') {
    switchAuthTab(mode);
    authModal.classList.remove('hidden');
  }

  openLoginBtn.addEventListener('click', () => openAuthModal('login'));
  openRegisterBtn.addEventListener('click', () => openAuthModal('register'));
  closeAuthModal.addEventListener('click', () => authModal.classList.add('hidden'));
  authModal.addEventListener('click', (e) => {
    if (e.target === authModal) authModal.classList.add('hidden');
  });

  tabLogin.addEventListener('click', () => switchAuthTab('login'));
  tabRegister.addEventListener('click', () => switchAuthTab('register'));

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      window.showToast(data.error || 'Login failed.', 'error');
      return;
    }

    saveSession(data.token, data.user);
    authModal.classList.add('hidden');
    loginForm.reset();
    window.showToast(`Welcome back, ${data.user.name}!`, 'success');
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const studentId = document.getElementById('reg-student-id').value;
    const password = document.getElementById('reg-password').value;

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, studentId, password })
    });
    const data = await res.json();
    if (!res.ok) {
      window.showToast(data.error || 'Registration failed.', 'error');
      return;
    }

    saveSession(data.token, data.user);
    authModal.classList.add('hidden');
    registerForm.reset();
    window.showToast('Account created! You are logged in.', 'success');
  });

  logoutBtn.addEventListener('click', async () => {
    const token = getToken();
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
    clearSession();
    window.showToast('Logged out.');
  });

  myPostsBtn.addEventListener('click', () => {
    showingMine = !showingMine;
    myPostsBtn.textContent = showingMine ? 'All Posts' : 'My Posts';
    if (window.FindItFeed) window.FindItFeed.toggleMine(showingMine);
  });

  window.FindItAuth = { getToken, getUser, openAuthModal };
  updateAuthUI();
})();
