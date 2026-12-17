import { motion } from 'framer-motion';
import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLogOut } from '../../hooks/useLogOut.js';
import { useSession } from '../../hooks/useSession.js';
import { cx } from '../../lib/cx.js';
import { DURATION, EASE } from '../../lib/motion.js';
import { Button } from '../ui/Button.jsx';
import { Dialog } from '../ui/Dialog.jsx';
import { AccountMenu } from './AccountMenu.jsx';
import { Logo } from './Logo.jsx';

const LINKS = [
  { to: '/doctors', label: 'Doctors', testId: 'nav-doctors' },
  { to: '/#specialities', label: 'Specialities', testId: 'nav-specialities' },
  { to: '/#how-it-works', label: 'How it works', testId: 'nav-how-it-works' },
];

const ACCOUNT_LINKS = [
  { to: '/appointments', label: 'My appointments', testId: 'nav-appointments' },
  { to: '/profile', label: 'Profile', testId: 'nav-profile' },
];

/** On the landing page the bar steps aside while scrolling down and returns on the way up. */
function useHidden(onLanding) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!onLanding) return undefined;
    let last = window.scrollY;
    const onScroll = () => {
      const { scrollY } = window;
      if (Math.abs(scrollY - last) < 8) return;
      setHidden(scrollY > last && scrollY > 80);
      last = scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      setHidden(false);
    };
  }, [onLanding]);

  return hidden;
}

/** Desktop links. A highlight glides to whichever one is hovered, focused or current. */
function NavLinks({ pathname }) {
  const [hovered, setHovered] = useState(null);
  const highlighted = hovered ?? LINKS.find(({ to }) => to === pathname)?.to;

  return (
    <ul className="hidden items-center md:flex" onPointerLeave={() => setHovered(null)}>
      {LINKS.map(({ to, label, testId }) => (
        <li key={to} className="relative">
          {highlighted === to && (
            <motion.span
              layoutId="nav-highlight"
              className="absolute inset-0 rounded-control bg-sand-200/70"
              transition={{ duration: DURATION.base, ease: EASE }}
            />
          )}
          <NavLink
            to={to}
            end
            data-testid={testId}
            onPointerEnter={() => setHovered(to)}
            onFocus={() => setHovered(to)}
            onBlur={() => setHovered(null)}
            className="relative flex h-11 items-center rounded-control px-4 text-sm font-medium lg:px-5"
          >
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function Navbar() {
  const { pathname } = useLocation();
  const hidden = useHidden(pathname === '/');
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const { isLoggedIn } = useSession();
  const logOut = useLogOut();
  const menuLinks = isLoggedIn ? [...LINKS, ...ACCOUNT_LINKS] : LINKS;

  return (
    <header
      className={cx(
        'fixed inset-x-3 top-3 z-40 mx-auto max-w-(--container-page) rounded-card border border-sand-200 bg-sand-50 text-ink-900 shadow-soft transition-transform duration-320 focus-within:translate-y-0 md:inset-x-6',
        hidden && '-translate-y-24',
      )}
    >
      <nav
        aria-label="Main"
        className="flex h-16 items-center justify-between pr-2.5 pl-4 md:grid md:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          to="/"
          aria-label="MediSlot home"
          data-testid="nav-logo"
          className="flex justify-self-start rounded-control"
        >
          <Logo />
        </Link>

        <NavLinks pathname={pathname} />

        <div className="hidden items-center gap-1 justify-self-end md:flex">
          {isLoggedIn ? (
            <AccountMenu />
          ) : (
            <>
              <Button to="/login" size="sm" variant="ghost" data-testid="nav-login">
                Log in
              </Button>
              <Button to="/register" size="sm" className="max-lg:hidden" data-testid="nav-register">
                Create account
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          data-testid="nav-menu-open"
          onClick={() => setMenuOpen(true)}
          className="grid size-11 place-items-center rounded-control md:hidden"
        >
          <Menu aria-hidden="true" size={24} strokeWidth={1.5} />
        </button>
      </nav>

      <Dialog
        open={menuOpen}
        onClose={closeMenu}
        title="Menu"
        hideTitle
        layout="top"
        testId="nav-menu"
      >
        <ul className="mt-2">
          {menuLinks.map(({ to, label, testId }) => (
            <li key={to} className="border-b border-sand-200">
              <Link
                to={to}
                onClick={closeMenu}
                data-testid={`${testId}-mobile`}
                className="heading-sm flex min-h-16 items-center text-h3"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        {isLoggedIn ? (
          <Button
            variant="secondary"
            className="mt-8 w-full"
            onClick={() => {
              closeMenu();
              logOut();
            }}
            data-testid="nav-logout-mobile"
          >
            Log out
          </Button>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Button
              to="/login"
              variant="secondary"
              onClick={closeMenu}
              data-testid="nav-login-mobile"
            >
              Log in
            </Button>
            <Button to="/register" onClick={closeMenu} data-testid="nav-register-mobile">
              Create account
            </Button>
          </div>
        )}
      </Dialog>
    </header>
  );
}
