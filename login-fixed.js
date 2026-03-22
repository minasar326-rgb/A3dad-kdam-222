// FIXED LOGIN - Standalone JS
console.log('🔧 Login Fixed v1.0');

const ADMIN_USER = 'admin';
const ADMIN_PASS = '123456';

function checkLogin() {
  console.log('🔍 checkLogin');
  if (sessionStorage.getItem('isLoggedIn') === 'true') {
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('login-section').style.display = 'none';
    console.log('✅ Logged in - show dashboard');
    return true;
  }
  return false;
}

function showError(msg) {
  const errorDiv = document.getElementById('login-error');
  if (errorDiv) {
    errorDiv.textContent = msg;
    errorDiv.classList.remove('hidden');
    setTimeout(() => errorDiv.classList.add('hidden'), 5000);
  }
}

function handleLogin(e) {
  e.preventDefault();
  console.log('🔑 handleLogin triggered');
  
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  
  console.log('Login attempt:', username, '***');
  
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    sessionStorage.setItem('isLoggedIn', 'true');
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    console.log('🎉 SUCCESS - redirecting');
    checkLogin();
  } else {
    console.log('❌ FAILED');
    showError('❌ اسم المستخدم أو كلمة السر خاطئة!');
  }
}

// IMMEDIATE attach - no waiting
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM ready');
  const form = document.getElementById('login-form');
  if (form) {
    form.addEventListener('submit', handleLogin);
    console.log('✅ Form listener attached');
  }
  checkLogin();
});

// Fallback immediate attach
(function() {
  const form = document.getElementById('login-form');
  if (form) form.addEventListener('submit', handleLogin);
})();

