import { getSession, clearSession } from './storage.js';

export function requireLogin(redirectTo = '/login.html') {
  const session = getSession();
  if (!session.loggedIn) {
    window.location.replace(redirectTo);
    return null;
  }
  return session;
}

export function requireAdmin() {
  const session = requireLogin();
  if (!session) return null;
  if (session.role !== 'admin') {
    window.location.replace('/user.html');
    return null;
  }
  return session;
}

export function requireUser() {
  return requireLogin();
}

export function logout() {
  clearSession();
  window.location.replace('/login.html');
}
