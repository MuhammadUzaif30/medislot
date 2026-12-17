import { cx } from '@site/lib/cx.js';

// No overflow wrapper: it would clip the row menus and stop the header from sticking to the page
export function TableFrame({ label, className, children, ...props }) {
  return (
    <div className={cx('rounded-card border border-sand-200 shadow-soft', className)}>
      <table aria-label={label} className="w-full border-separate border-spacing-0" {...props}>
        {children}
      </table>
    </div>
  );
}
