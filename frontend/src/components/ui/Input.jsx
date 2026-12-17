import { forwardRef } from 'react';
import { controlClasses, Field } from './Field.jsx';

export const Input = forwardRef(function Input(
  { id, label, hint, error, className, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => <input ref={ref} className={controlClasses(error)} {...control} {...props} />}
    </Field>
  );
});
