import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLogOut } from '../../hooks/useLogOut.js';
import { useSession } from '../../hooks/useSession.js';
import { cx } from '../../lib/cx.js';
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

/** True while the landing hero is still behind the bar. */
function useOverHero(pathname) {
  const onLanding = pathname === '/';
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const hero = onLanding && document.getElementById('hero');
    if (!hero) return undefined;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), {
      rootMargin: '-72px 0px 0px 0px',
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [onLanding]);

  return onLanding && heroVisible;
}

export function Navbar() {
  const location = useLocation();
  const overHero = useOverHero(location.pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const { isLoggedIn } = useSession();
  const logOut = useLogOut();
  const menuLinks = isLoggedIn ? [...LINKS, ...ACCOUNT_LINKS] : LINKS;

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-40 border-b transition-colors duration-320',
        overHero
          ? 'on-dark border-transparent text-sand-50'
          : 'border-sand-200 bg-sand-50 text-ink-900',
      )}
    >
      <nav aria-label="Main" className="container-page flex h-16 items-center gap-8 lg:h-18">
        <Link
          to="/"
          aria-label="MediSlot home"
          data-testid="nav-logo"
          className="flex rounded-control"
        >
          <Logo onDark={overHero} />
        </Link>

        <ul className="ml-auto hidden items-center gap-1 md:flex">
          {LINKS.map(({ to, label, testId }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                data-testid={testId}
                className={cx(
                  'flex h-11 items-center rounded-control px-4 text-sm font-medium transition',
                  overHero ? 'hover:bg-sand-50/12' : 'hover:bg-sand-100',
                )}
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          {isLoggedIn ? (
            <AccountMenu overHero={overHero} />
          ) : (
            <Button
              to="/login"
              size="sm"
              variant={overHero ? 'inverse' : 'secondary'}
              data-testid="nav-login"
            >
              Log in
            </Button>
          )}
        </div>

        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          data-testid="nav-menu-open"
          onClick={() => setMenuOpen(true)}
          className="-mr-2 ml-auto grid size-11 place-items-center rounded-control md:hidden"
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
