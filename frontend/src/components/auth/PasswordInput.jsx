import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { controlClasses, Field } from '../ui/Field.jsx';

export const PasswordInput = forwardRef(function PasswordInput(
  { id, label = 'Password', hint, error, className, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <input
            ref={ref}
            type={visible ? 'text' : 'password'}
            className={cx(controlClasses(error), 'pr-13')}
            {...control}
            {...props}
          />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            data-testid={`${props['data-testid']}-toggle`}
            onClick={() => setVisible(!visible)}
            className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-control text-ink-600 transition hover:text-ink-900"
          >
            <Icon aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </Field>
  );
});
