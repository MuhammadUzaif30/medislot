import { cx } from '../../lib/cx.js';

const shade = (percent) => `color-mix(in srgb, var(--color-ink-900) ${percent}%, transparent)`;

// Where the soft pool of shade sits behind the copy on larger screens
const POOL_Y = { top: 32, center: 52, bottom: 78 };

/** Soft shading that keeps copy, navbar and rail readable. There is never a box around the text. */
export function HeroScrim({ align, valign }) {
  const pool = `radial-gradient(ellipse 46% 44% at ${align === 'right' ? 74 : 24}% ${POOL_Y[valign]}%, ${shade(50)}, ${shade(34)} 45%, transparent)`;
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-ink-900/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-ink-900/55 to-transparent" />
      <div className="absolute inset-y-0 right-0 w-20 bg-linear-to-l from-ink-900/45 to-transparent lg:w-28" />

      {/* Phones are too narrow for a side scrim, so shade from the copy's vertical position */}
      <div
        className={cx(
          'absolute inset-0 md:hidden',
          valign === 'top'
            ? 'bg-linear-to-b from-ink-900/55 via-ink-900/45 via-45% to-transparent to-70%'
            : 'bg-linear-to-t from-ink-900/70 via-ink-900/55 via-40% to-transparent to-70%',
        )}
      />
      <div
        className={cx(
          'absolute inset-y-0 hidden w-4/5 from-ink-900/55 to-transparent md:block',
          align === 'right' ? 'right-0 bg-linear-to-l' : 'left-0 bg-linear-to-r',
        )}
      />
      <div className="absolute inset-0 hidden md:block" style={{ backgroundImage: pool }} />
    </>
  );
}
