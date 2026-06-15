import { getUsers, saveUsers, getSession } from './storage.js';

const session = getSession();
if (session.loggedIn) {
  window.location.replace(session.role === 'admin' ? '/admin.html' : '/user.html');
}

const form = document.getElementById('registerForm');
const errorAlert = document.getElementById('errorAlert');
const successAlert = document.getElementById('successAlert');

form.addEventListener('submit', function (e) {
  e.preventDefault();
  errorAlert.classList.add('d-none');
  successAlert.classList.add('d-none');

  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirm = document.getElementById('confirmPassword').value;

  if (password !== confirm) {
    errorAlert.textContent = 'Passwords do not match.';
    errorAlert.classList.remove('d-none');
    return;
  }

  if (password.length < 6) {
    errorAlert.textContent = 'Password must be at least 6 characters.';
    errorAlert.classList.remove('d-none');
    return;
  }

  const users = getUsers();

  if (users.find(u => u.username === username)) {
    errorAlert.textContent = 'That username is already taken.';
    errorAlert.classList.remove('d-none');
    return;
  }

  const newUser = {
    id: Date.now(),
    username,
    email,
    password,
    role: 'user'
  };

  users.push(newUser);
  saveUsers(users);

  successAlert.textContent = 'Account created! Redirecting to login…';
  successAlert.classList.remove('d-none');
  form.reset();

  setTimeout(() => {
    window.location.replace('/login.html');
  }, 1800);
});
