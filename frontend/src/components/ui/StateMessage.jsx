import { cx } from '../../lib/cx.js';

/** Shared layout for empty and error states: a short line, help text and one action. */
export function StateMessage({ icon: Icon, title, children, action, className, ...props }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center rounded-panel border border-dashed border-sand-200 px-6 py-16 text-center',
        className,
      )}
      {...props}
    >
      {Icon && (
        <Icon aria-hidden="true" size={24} strokeWidth={1.5} className="mb-4 text-teal-600" />
      )}
      <p className="heading-sm text-h4">{title}</p>
      {children && <p className="mt-2 max-w-[46ch] text-balance text-ink-600">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
