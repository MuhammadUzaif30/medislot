import { cx } from '../../lib/cx.js';

/** A shimmering placeholder. Size and radius come from `className`. */
export function Skeleton({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cx('relative block overflow-hidden bg-sand-200/60', className)}
    >
      <span className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-sand-100 to-transparent" />
    </span>
  );
}
