import { cx } from '../../lib/cx.js';

// `bottom` leaves the middle of the picture clear: its copy sits along the top and bottom edges
const SIDE = {
  bottom:
    'bg-linear-to-t from-teal-950/90 via-teal-950/5 via-60% to-teal-950/65 md:via-teal-950/10 md:via-55%',
  left: 'bg-linear-to-t from-teal-950/90 via-teal-950/55 to-teal-950/10 md:bg-linear-to-r md:from-teal-950/90 md:via-teal-950/45 md:to-transparent md:to-85%',
};

/** Deep teal shading that keeps copy, navbar and timeline readable. Never a box around the text. */
export function HeroShade({ side, visible = true }) {
  return (
    <div
      className={cx('absolute inset-0 transition-opacity duration-650', !visible && 'opacity-0')}
    >
      <div className={cx('absolute inset-0', SIDE[side])} />
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-teal-950/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-teal-950/80 to-transparent" />
    </div>
  );
}
