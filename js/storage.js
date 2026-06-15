const ITEMS_KEY = 'lf_items';
const USERS_KEY = 'lf_users';
const SESSION_KEY = 'lf_session';

export function getItems() {
  return JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
}

export function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

export function getUsers() {
  let users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  if (!users.find(u => u.role === 'admin')) {
    users.push({ id: 1, username: 'admin', password: 'admin123', role: 'admin', email: 'admin@school.edu' });
    saveUsers(users);
  }
  return users;
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || '{"loggedIn":false}');
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function seedItems() {
  if (getItems().length === 0) {
    saveItems([
      { id: 1001, name: 'Black Wallet', location: 'Library – 2nd Floor', description: 'Leather wallet with student ID inside', status: 'Available', date: '2026-06-10' },
      { id: 1002, name: 'Blue Water Bottle', location: 'Gymnasium', description: 'Hydro Flask, dark blue, dented cap', status: 'Available', date: '2026-06-12' },
      { id: 1003, name: 'iPhone 14', location: 'Cafeteria', description: 'Black case, cracked screen protector', status: 'Claimed', date: '2026-06-08' },
    ]);
  }
}
