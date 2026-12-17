import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';

const VARIANTS = {
  primary: 'bg-teal-800 text-sand-50 hover:bg-teal-600',
  secondary: 'border border-teal-800 text-teal-800 hover:bg-teal-50',
  ghost: 'text-teal-800 hover:bg-teal-50',
  danger: 'bg-danger text-sand-50 hover:bg-danger/90',
  accent: 'bg-coral-500 text-ink-900 hover:bg-coral-500/90',
  // For photos and dark backgrounds
  inverse: 'border border-sand-50/60 text-sand-50 hover:border-sand-50 hover:bg-sand-50/10',
};

const SIZES = { md: 'h-12 px-6', sm: 'h-11 px-5 text-sm' };

/** Renders a link when given `to`, otherwise a button. */
export function Button({
  variant = 'primary',
  size = 'md',
  to,
  loading = false,
  disabled = false,
  className,
  children,
  ...props
}) {
  const classes = cx(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <LoaderCircle aria-hidden="true" size={20} strokeWidth={1.5} className="animate-spin" />
      )}
      {children}
    </button>
  );
}
