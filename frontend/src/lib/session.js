// The patient's login token. It lives in localStorage, so a login survives a reload and is shared
// between tabs.
const KEY = 'medislot-token';

const listeners = new Set();
let session = { token: localStorage.getItem(KEY), endedBy: null };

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
  update({ token, endedBy: null });
}

/** @param {'user' | 'expiry'} endedBy decides where a protected page sends the visitor next */
export function endSession(endedBy) {
  localStorage.removeItem(KEY);
  update({ token: null, endedBy });
}

// Another tab logged in or out. The key is null when all of localStorage is cleared.
window.addEventListener('storage', ({ key }) => {
  if (key !== KEY && key !== null) return;
  const token = localStorage.getItem(KEY);
  if (token !== session.token) update({ token, endedBy: token ? null : 'user' });
});
