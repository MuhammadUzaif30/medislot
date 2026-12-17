import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';

export function TextLink({ className, ...props }) {
  return (
    <Link
      className={cx(
        'rounded-control font-medium text-teal-800 underline decoration-teal-300 underline-offset-4 transition hover:decoration-teal-800',
        className,
      )}
      {...props}
    />
  );
}
