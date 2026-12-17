import { CircleAlert } from 'lucide-react';
import { cx } from '../../lib/cx.js';

/** A problem with the whole form rather than one field. */
export function FormAlert({ className, children, ...props }) {
  return (
    <p
      role="alert"
      className={cx(
        'flex gap-3 rounded-control border border-danger/40 bg-danger/8 px-4 py-3 text-sm',
        className,
      )}
      {...props}
    >
      <CircleAlert
        aria-hidden="true"
        size={20}
        strokeWidth={1.5}
        className="mt-px shrink-0 text-danger"
      />
      {children}
    </p>
  );
}
