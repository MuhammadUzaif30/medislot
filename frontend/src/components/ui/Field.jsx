import { CircleAlert } from 'lucide-react';
import { useId } from 'react';
import { cx } from '../../lib/cx.js';

export const controlClasses = (error) =>
  cx(
    'h-12 w-full rounded-control border bg-sand-50 px-4 text-ink-900 transition placeholder:text-ink-400 disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-400',
    error ? 'border-danger' : 'border-sand-200 hover:border-sand-500',
  );

/** Label, control and message, wired together for screen readers. `children` renders the control. */
export function Field({ id, label, hint, error, className, children }) {
  const fallbackId = useId();
  const controlId = id ?? fallbackId;
  const messageId = `${controlId}-message`;
  const message = error ?? hint;

  return (
    <div className={className}>
      <label htmlFor={controlId} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children({
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={cx('mt-2 flex gap-1.5 text-sm', error ? 'text-danger' : 'text-ink-600')}
        >
          {error && (
            <CircleAlert
              aria-hidden="true"
              size={16}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0"
            />
          )}
          {message}
        </p>
      )}
    </div>
  );
}
