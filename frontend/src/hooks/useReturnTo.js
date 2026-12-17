import { useState } from 'react';
import { useLocation } from 'react-router-dom';

/** The page that asked for a login, or `fallback`. Fixed for as long as the form is on screen. */
export function useReturnTo(fallback) {
  const { state } = useLocation();
  const [arrival] = useState(state);
  return { arrival, returnTo: arrival?.from ?? fallback };
}
