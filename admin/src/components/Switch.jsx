import { cx } from '@site/lib/cx.js';

/** On/off control. The visible text next to it says the state, so colour isn't the only sign. */
export function Switch({ checked, onChange, label, children, className, ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'inline-flex min-h-11 items-center gap-3 rounded-control text-sm whitespace-nowrap',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cx(
          'flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors',
          checked ? 'bg-teal-600' : 'bg-ink-400',
        )}
      >
        <span
          className={cx(
            'size-5 rounded-full bg-sand-50 transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
      <span aria-hidden={label ? true : undefined}>{children}</span>
    </button>
  );
}
