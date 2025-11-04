// Show/hide forms helper
const BASE_URL = "http://localhost:5000";
function showForm(form) {
  document.getElementById('landing').style.display = (form === 'landing') ? 'block' : 'none';
  document.getElementById('login-box').style.display = (form === 'login') ? 'block' : 'none';
  document.getElementById('signup-box').style.display = (form === 'signup') ? 'block' : 'none';
  document.getElementById('login-error').textContent = '';
  document.getElementById('signup-error').textContent = '';
}

// Signup handler
document.getElementById('signup-form').onsubmit = async function (e) {
  e.preventDefault();
  const username = document.getElementById('signup-username').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value.trim();
  const confirmPassword = document.getElementById('signup-confirm-password').value.trim();

  if (password !== confirmPassword) {
    document.getElementById('signup-error').textContent = 'Passwords do not match.';
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, confirmPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      // Store username and redirect to dashboard
      sessionStorage.setItem('username', username);
      window.location.href = '/dashboard.html';
    } else {
      document.getElementById('signup-error').textContent = data.error || 'Signup failed.';
    }
  } catch (err) {
    document.getElementById('signup-error').textContent = 'Network error.';
  }
};

// Login handler
// CHANGE: log in via email

document.getElementById('login-form').onsubmit = async function (e) {
  e.preventDefault();
  const email = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();

  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      sessionStorage.setItem('email', email);
      // Store user warehouseIds from response if available
      if (data.warehouses && Array.isArray(data.warehouses) && data.warehouses.length > 0) {
        const warehouseIds = data.warehouses.map(w => w._id).join(',');
        sessionStorage.setItem('warehouseIds', warehouseIds);
      } else {
        sessionStorage.removeItem('warehouseIds');
      }
      window.location.href = '/dashboard.html';
    } else {
      document.getElementById('login-error').textContent = data.error || 'Login failed';
    }
  } catch (err) {
    document.getElementById('login-error').textContent = 'Network error';
  }
};
