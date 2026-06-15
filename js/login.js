import { getUsers, getSession, saveSession } from './storage.js';

const session = getSession();
if (session.loggedIn) {
  window.location.replace(session.role === 'admin' ? '/admin.html' : '/user.html');
}

const roleAdmin = document.getElementById('roleAdmin');
const roleUser = document.getElementById('roleUser');
const adminHint = document.getElementById('adminHint');
const registerLink = document.getElementById('registerLink');
const errorAlert = document.getElementById('errorAlert');
const loginForm = document.getElementById('loginForm');

roleAdmin.addEventListener('change', () => {
  adminHint.classList.remove('d-none');
  registerLink.classList.add('d-none');
});

roleUser.addEventListener('change', () => {
  adminHint.classList.add('d-none');
  registerLink.classList.remove('d-none');
});

loginForm.addEventListener('submit', function (e) {
  e.preventDefault();
  errorAlert.classList.add('d-none');

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const role = document.querySelector('input[name="role"]:checked').value;

  const users = getUsers();
  const user = users.find(u =>
    u.username === username &&
    u.password === password &&
    u.role === role
  );

  if (!user) {
    errorAlert.textContent = 'Invalid username or password for the selected role.';
    errorAlert.classList.remove('d-none');
    return;
  }

  saveSession({ loggedIn: true, username: user.username, role: user.role });
  window.location.replace(role === 'admin' ? '/admin.html' : '/user.html');
});
