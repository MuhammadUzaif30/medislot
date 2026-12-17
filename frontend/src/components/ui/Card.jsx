import { cx } from '../../lib/cx.js';

export function Card({ as: Tag = 'div', className, ...props }) {
  return (
    <Tag
      className={cx('rounded-card border border-sand-200 bg-sand-50 p-6 shadow-soft', className)}
      {...props}
    />
  );
}
