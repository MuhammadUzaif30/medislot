import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../../hooks/useSession.js';

/**
 * Sends visitors without a login to /login, which brings them back here afterwards. Logging out on
 * a protected page goes home instead, because they just chose to leave.
 */
export function RequireAuth() {
  const { isLoggedIn, endedBy } = useSession();
  const { pathname, search } = useLocation();
  // Kept from the first render: while this page fades out, the location is already the next page's
  const [arrival] = useState({ from: pathname + search, loggedIn: isLoggedIn });

  if (isLoggedIn) return <Outlet />;
  if (arrival.loggedIn && endedBy === 'user') return <Navigate to="/" replace />;
  return (
    <Navigate to="/login" replace state={{ from: arrival.from, expired: endedBy === 'expiry' }} />
  );
}
