import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** New pages open at the top. Links with a #hash jump to that section and move focus there. */
export function ScrollManager() {
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [hash, key, navigationType]);

  return null;
}
