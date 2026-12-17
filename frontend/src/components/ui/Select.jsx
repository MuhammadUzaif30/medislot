import { ChevronDown } from 'lucide-react';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.js';
import { controlClasses, Field } from './Field.jsx';

export const Select = forwardRef(function Select(
  { id, label, hint, error, className, children, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <select
            ref={ref}
            className={cx(controlClasses(error), 'appearance-none pr-11')}
            {...control}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden="true"
            size={20}
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-600"
          />
        </div>
      )}
    </Field>
  );
});
