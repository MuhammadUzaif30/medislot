import { useSyncExternalStore } from 'react';
import { getSession, onSessionChange } from '../lib/session.js';

export function useSession() {
  const { token, endedBy } = useSyncExternalStore(onSessionChange, getSession);
  return { isLoggedIn: Boolean(token), endedBy };
}
