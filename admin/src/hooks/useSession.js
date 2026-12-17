import { useSyncExternalStore } from 'react';
import { getSession, onSessionChange } from '../lib/session.js';

/** `{ role, expired }`, where role is `admin`, `doctor` or null when logged out. */
export const useSession = () => useSyncExternalStore(onSessionChange, getSession);
