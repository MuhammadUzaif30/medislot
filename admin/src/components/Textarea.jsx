import { controlClasses, Field } from '@site/components/ui/Field.jsx';
import { cx } from '@site/lib/cx.js';
import { forwardRef } from 'react';

export const Textarea = forwardRef(function Textarea(
  { id, label, hint, error, className, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <textarea
          ref={ref}
          className={cx(controlClasses(error), 'block min-h-44 resize-y py-3')}
          {...control}
          {...props}
        />
      )}
    </Field>
  );
});
