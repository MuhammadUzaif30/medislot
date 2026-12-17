import { cx } from '@site/lib/cx.js';
import { imageUrl } from '../lib/api.js';

/** Decorative: the person's name is always written next to it. */
export function Avatar({ src, className }) {
  return (
    <span className={cx('block shrink-0 overflow-hidden rounded-full bg-teal-50', className)}>
      {src && (
        <img
          src={imageUrl(src)}
          alt=""
          loading="lazy"
          className="size-full object-cover object-top"
        />
      )}
    </span>
  );
}
