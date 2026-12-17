import { useQuery } from '@tanstack/react-query';
import { CalendarDays, ChevronDown, LogOut, UserRound } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLogOut } from '../../hooks/useLogOut.js';
import { imageUrl } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { meQuery } from '../../lib/queries.js';

const ITEM =
  'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-sm font-medium transition hover:bg-sand-100';

const LINKS = [
  { to: '/appointments', label: 'My appointments', icon: CalendarDays, testId: 'nav-appointments' },
  { to: '/profile', label: 'Profile', icon: UserRound, testId: 'nav-profile' },
];

/** Desktop account menu: a button that opens a short list of links. */
export function AccountMenu({ overHero }) {
  const { data: user } = useQuery(meQuery);
  const logOut = useLogOut();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);
  const listId = useId();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!root.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        // Tabbing past the last item closes the list
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        data-testid="nav-account"
        onClick={() => setOpen(!open)}
        className={cx(
          'flex h-11 items-center gap-2.5 rounded-control pr-2 pl-1.5 text-sm font-medium transition',
          overHero ? 'hover:bg-sand-50/12' : 'hover:bg-sand-100',
        )}
      >
        <span className="size-8 overflow-hidden rounded-full bg-teal-50">
          {user && <img src={imageUrl(user.image)} alt="" className="size-full object-cover" />}
        </span>
        <span className="max-w-32 truncate" data-testid="nav-account-name">
          {user?.name.split(' ')[0] ?? 'Account'}
        </span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          strokeWidth={1.5}
          className={cx('transition', open && 'rotate-180')}
        />
      </button>

      <ul
        id={listId}
        hidden={!open}
        className="absolute top-full right-0 mt-2 w-60 rounded-card border border-sand-200 bg-sand-50 p-2 text-ink-900 shadow-lift"
      >
        {LINKS.map(({ to, label, icon: Icon, testId }) => (
          <li key={to}>
            <Link to={to} onClick={close} data-testid={testId} className={ITEM}>
              <Icon aria-hidden="true" size={20} strokeWidth={1.5} className="text-teal-600" />
              {label}
            </Link>
          </li>
        ))}
        <li className="mt-2 border-t border-sand-200 pt-2">
          <button type="button" onClick={logOut} data-testid="nav-logout" className={ITEM}>
            <LogOut aria-hidden="true" size={20} strokeWidth={1.5} className="text-teal-600" />
            Log out
          </button>
        </li>
      </ul>
    </div>
  );
}
