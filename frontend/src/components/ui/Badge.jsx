import { cx } from '../../lib/cx.js';

// Dark text on a light tint keeps every status readable (AA); the dot carries the colour
const STATUSES = {
  booked: { label: 'Booked', tint: 'bg-teal-600/12', dot: 'bg-teal-600' },
  paid: { label: 'Paid', tint: 'bg-success/14', dot: 'bg-success' },
  cancelled: { label: 'Cancelled', tint: 'bg-danger/12', dot: 'bg-danger' },
  completed: { label: 'Completed', tint: 'bg-ink-900/8', dot: 'bg-ink-600' },
};

export function Badge({ status, className, ...props }) {
  const { label, tint, dot } = STATUSES[status];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium text-ink-900',
        tint,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cx('size-1.5 rounded-full', dot)} />
      {label}
    </span>
  );
}
