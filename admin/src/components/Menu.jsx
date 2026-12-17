import { cx } from '@site/lib/cx.js';
import { useEffect, useId, useRef, useState } from 'react';

const ITEM =
  'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-sm font-medium transition hover:bg-sand-100';

/** A button that opens a short list of actions. `items`: `{ label, icon, onSelect, testId }`. */
export function Menu({ button, buttonClassName, items, className, ...buttonProps }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!root.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current.focus();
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
      className={cx('relative', className)}
      onBlur={(event) => {
        // Tabbing past the last item closes the list
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className={buttonClassName}
        {...buttonProps}
      >
        {button}
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute top-full right-0 z-20 mt-1 w-56 rounded-card border border-sand-200 bg-sand-50 p-2 text-ink-900 shadow-lift"
      >
        {items.map(({ label, icon: Icon, onSelect, testId }) => (
          <li key={label}>
            <button
              type="button"
              data-testid={testId}
              className={ITEM}
              onClick={() => {
                setOpen(false);
                trigger.current.focus();
                onSelect();
              }}
            >
              <Icon aria-hidden="true" size={20} strokeWidth={1.5} className="text-teal-600" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
