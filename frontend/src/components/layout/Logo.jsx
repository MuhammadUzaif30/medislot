import { cx } from '../../lib/cx.js';

/** Wordmark plus mark: a day with one slot picked. Text takes the current colour. */
export function Logo({ onDark = false, className }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true" fill="none">
        <rect width="32" height="32" rx="9" className={onDark ? 'fill-sand-50' : 'fill-teal-800'} />
        <path
          d="M9 10.5h14"
          strokeWidth="3"
          strokeLinecap="round"
          className={onDark ? 'stroke-teal-800' : 'stroke-sand-50'}
        />
        <rect
          x="8"
          y="16"
          width="7"
          height="7"
          rx="2.2"
          strokeWidth="1.6"
          className={onDark ? 'stroke-teal-600' : 'stroke-teal-300'}
        />
        <rect
          x="17"
          y="16"
          width="7"
          height="7"
          rx="2.2"
          className={onDark ? 'fill-teal-800' : 'fill-sand-50'}
        />
      </svg>
      <span className="heading-sm text-[1.4375rem] leading-none font-semibold">MediSlot</span>
    </span>
  );
}
