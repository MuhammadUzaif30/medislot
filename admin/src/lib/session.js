// The panel login. Only admin and doctor tokens count; the API checks the role again on every call.
const KEY = 'medislot-panel-token';
const PANEL_ROLES = ['admin', 'doctor'];
const SIGNED_OUT = { token: null, role: null };

const listeners = new Set();

function readRole(token) {
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    return JSON.parse(atob(payload)).role;
  } catch {
    return null;
  }
}

function fromStorage() {
  const token = localStorage.getItem(KEY);
  const role = token && readRole(token);
  return PANEL_ROLES.includes(role) ? { token, role } : SIGNED_OUT;
}

let session = { ...fromStorage(), expired: false };

function update(next) {
  session = next;
  listeners.forEach((listener) => listener(session));
}

export const getSession = () => session;

export function onSessionChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function startSession(token) {
  localStorage.setItem(KEY, token);
  update({ ...fromStorage(), expired: false });
}

export function endSession({ expired = false } = {}) {
  localStorage.removeItem(KEY);
  update({ ...SIGNED_OUT, expired });
}

// Another tab logged in or out. The key is null when all of localStorage is cleared.
window.addEventListener('storage', ({ key }) => {
  if (key !== KEY && key !== null) return;
  const next = fromStorage();
  if (next.token !== session.token) update({ ...next, expired: false });
});
