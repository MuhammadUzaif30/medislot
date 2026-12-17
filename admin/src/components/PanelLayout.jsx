import { Logo } from '@site/components/layout/Logo.jsx';
import { Dialog } from '@site/components/ui/Dialog.jsx';
import { useToast } from '@site/components/ui/toast-context.js';
import { cx } from '@site/lib/cx.js';
import { DURATION, EASE } from '@site/lib/motion.js';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ChevronDown, LogOut, Menu as MenuIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession.js';
import { homeOf, NAV, titleOf } from '../lib/nav.js';
import { profileQuery } from '../lib/queries.js';
import { endSession } from '../lib/session.js';
import { Avatar } from './Avatar.jsx';
import { Menu } from './Menu.jsx';

function Sidebar({ role }) {
  return (
    <aside className="on-dark fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-teal-950 text-sand-100 lg:flex">
      <Link
        to={homeOf(role)}
        aria-label="MediSlot panel home"
        data-testid="nav-logo"
        className="mx-6 mt-6 self-start rounded-control text-sand-50"
      >
        <Logo onDark />
      </Link>
      <p className="label mx-6 mt-10 text-teal-300">{role === 'admin' ? 'Admin' : 'Doctor'}</p>
      <nav aria-label="Main" className="mt-3">
        <ul>
          {NAV[role].map(({ to, label, icon: Icon, testId }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === homeOf(role)}
                data-testid={testId}
                className={({ isActive }) =>
                  cx(
                    'relative flex h-12 items-center gap-3 px-6 text-sm font-medium transition-colors focus-visible:-outline-offset-2',
                    isActive ? 'bg-sand-50/8 text-sand-50' : 'hover:bg-sand-50/5',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        transition={{ duration: DURATION.base, ease: EASE }}
                        className="absolute inset-y-0 left-0 w-1 bg-teal-300"
                      />
                    )}
                    <Icon aria-hidden="true" size={20} strokeWidth={1.5} />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

function MobileNav({ role }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        data-testid="nav-menu-open"
        onClick={() => setOpen(true)}
        className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-control transition hover:bg-sand-100 lg:hidden"
      >
        <MenuIcon aria-hidden="true" size={24} strokeWidth={1.5} />
      </button>
      <Dialog open={open} onClose={close} title="Menu" hideTitle layout="top" testId="nav-menu">
        <ul className="mt-2">
          {NAV[role].map(({ to, label, testId }) => (
            <li key={to} className="border-b border-sand-200">
              <Link
                to={to}
                onClick={close}
                data-testid={`${testId}-mobile`}
                className="heading-sm flex min-h-16 items-center text-h3"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Dialog>
    </>
  );
}

function UserMenu({ role }) {
  const toast = useToast();
  const { data: doctor } = useQuery({ ...profileQuery, enabled: role === 'doctor' });
  const name = role === 'admin' ? 'Administrator' : doctor ? `Dr. ${doctor.name}` : 'Account';

  return (
    <Menu
      data-testid="user-menu"
      className="ml-auto"
      buttonClassName="flex h-11 items-center gap-2.5 rounded-control px-2 text-sm font-medium transition hover:bg-sand-100"
      button={
        <>
          <Avatar
            src={role === 'admin' ? '/static/default-avatar.svg' : doctor?.image}
            className="size-8"
          />
          <span className="max-w-44 truncate max-sm:sr-only" data-testid="user-name">
            {name}
          </span>
          <ChevronDown aria-hidden="true" size={20} strokeWidth={1.5} />
        </>
      }
      items={[
        {
          label: 'Log out',
          icon: LogOut,
          testId: 'logout',
          onSelect: () => {
            endSession();
            toast('You’re logged out.');
          },
        },
      ]}
    />
  );
}

/** Frame for one role's pages. Anyone else is sent to the login page or to their own home page. */
export function PanelLayout({ role }) {
  const session = useSession();
  const { pathname } = useLocation();
  const title = titleOf(role, pathname.replace(/\/$/, ''));
  const allowed = session.role === role;

  useEffect(() => {
    if (!allowed) return;
    document.title = `${title} | MediSlot panel`;
    window.scrollTo(0, 0);
  }, [allowed, title]);

  if (!session.role) return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (!allowed) return <Navigate to={homeOf(session.role)} replace />;

  return (
    <>
      <a
        href="#main"
        data-testid="skip-to-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-sand-50 px-4 py-3 text-sm font-medium text-teal-800 opacity-0 focus:translate-y-0 focus:opacity-100"
      >
        Skip to content
      </a>
      <Sidebar role={role} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-sand-200 bg-sand-50">
          <div className="container-page flex h-16 items-center gap-3 lg:h-18">
            <MobileNav role={role} />
            <h1 className="heading-sm truncate text-h4 sm:text-h3" data-testid="page-title">
              {title}
            </h1>
            <UserMenu role={role} />
          </div>
        </header>
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, ease: EASE }}
          className="container-page pt-8 pb-16"
        >
          <Outlet />
        </motion.main>
      </div>
    </>
  );
}
