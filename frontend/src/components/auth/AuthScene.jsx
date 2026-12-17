import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Check } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { cx } from '../../lib/cx.js';
import { DURATION, EASE } from '../../lib/motion.js';
import { centreOf, startDrifting } from '../../lib/stage.js';
import { BOARD, PHOTOS } from '../landing/hero-content.js';

// Where each photo floats until its slot is ready: x and y from the middle of the panel, size, tilt
const PLACES = {
  nurse: { x: -0.35, y: -0.2, size: 1, tilt: -8 },
  surgeon: { x: 0.37, y: 0.1, size: 1, tilt: 7 },
  stethoscope: { x: -0.02, y: -0.3, size: 0.72, tilt: 5 },
  family: { x: -0.37, y: 0.17, size: 0.86, tilt: 6 },
  xray: { x: 0.34, y: -0.25, size: 0.8, tilt: -6 },
  care: { x: 0.13, y: 0.2, size: 0.66, tilt: -5 },
  doctor: { x: -0.1, y: 0.06, size: 0.78, tilt: 4 },
  samples: { x: 0.14, y: -0.06, size: 0.6, tilt: -9 },
};

/** Each form field brings in its own share of the photos, in turn. */
const fieldFor = (photoIndex, fieldCount) => photoIndex % fieldCount;

/** Moves photos between floating and their slots as fields are completed. */
function usePhotos(stageRef, done) {
  const reducedMotion = usePrefersReducedMotion();
  const itemsRef = useRef([]);
  const doneKey = done.map(Number).join('');

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const items = PHOTOS.map(({ name }) => ({
      place: PLACES[name],
      slot: stage.querySelector(`[data-auth="slot-${name}"]`),
      photo: stage.querySelector(`[data-auth="photo-${name}"]`),
      drifter: {
        element: stage.querySelector(`[data-auth="photo-${name}"] > *`),
        depth: PLACES[name].size * 0.6,
        weight: 0,
      },
      landed: false,
    }));
    itemsRef.current = items;
    const context = gsap.context(() => {
      items.forEach(({ photo }) => gsap.set(photo, { scale: 0.2, opacity: 0 }));
    }, stage);
    const stopDrifting = reducedMotion
      ? undefined
      : startDrifting(items.map(({ drifter }) => drifter));
    return () => {
      stopDrifting?.();
      items.forEach(({ photo, drifter }) => gsap.killTweensOf([photo, drifter]));
      context.revert();
    };
  }, [stageRef, reducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    const landedFields = [...doneKey].map(Number);

    const arrange = (animate) => {
      let turn = 0;
      itemsRef.current.forEach((item, i) => {
        const { place, slot, photo, drifter } = item;
        const landed = Boolean(landedFields[fieldFor(i, landedFields.length)]);
        const settled = landed === item.landed && item.arrived;
        if (animate && settled) return;
        const target = landed
          ? { ...centreOf(slot, stage), scale: slot.offsetWidth / photo.offsetWidth, rotation: 0 }
          : {
              x: place.x * stage.offsetWidth,
              y: place.y * stage.offsetHeight,
              scale: place.size,
              rotation: place.tilt,
            };
        const duration = animate && !reducedMotion ? (item.arrived ? 0.95 : 1.4) : 0;
        const delay = duration ? turn * 0.07 + (item.arrived ? 0 : 0.15) : 0;
        turn += 1;
        item.landed = landed;
        item.arrived = true;
        gsap.to(photo, {
          ...target,
          opacity: 1,
          duration,
          delay,
          ease: 'power3.out',
          overwrite: true,
        });
        gsap.to(drifter, { weight: landed ? 0 : 1, duration: duration / 2, overwrite: true });
      });
    };

    arrange(true);
    let first = true;
    const observer = new ResizeObserver(() => {
      if (!first) arrange(false);
      first = false;
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef, doneKey, reducedMotion]);
}

/** A line that is pushed up and out by the next one. `*words*` are set in teal italics. */
function Headline({ text }) {
  return (
    <p className="heading-lg -mb-[0.22em] overflow-y-clip pb-[0.22em] text-h1 text-sand-50">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ y: '115%' }}
          animate={{ y: 0 }}
          exit={{ y: '-115%' }}
          transition={{ duration: DURATION.slow, ease: EASE }}
          className="block"
        >
          {text.split('*').map((part, i) =>
            i % 2 ? (
              <em key={i} className="text-teal-300">
                {part}
              </em>
            ) : (
              part
            ),
          )}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

/**
 * The animated half of the login and register pages. Photos float around an empty calendar and drop
 * into it as fields are completed; while a password is being typed they turn their backs.
 * Decorative: everything it says is also in the form.
 *
 * @param {{ done: boolean[], covered: boolean, failed: boolean, headline: string }} props
 */
export function AuthScene({ done, covered, failed, headline }) {
  const stageRef = useRef(null);
  const boardRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const ready = done.every(Boolean);
  usePhotos(stageRef, done);

  // A refused login rattles the calendar
  useEffect(() => {
    if (!failed || reducedMotion) return undefined;
    const tween = gsap.fromTo(
      boardRef.current,
      { x: 0 },
      { keyframes: { x: [0, -12, 10, -6, 4, 0] }, duration: 0.5, ease: 'power1.inOut' },
    );
    return () => tween.revert();
  }, [failed, reducedMotion]);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      data-testid="auth-scene"
      data-covered={covered}
      data-landed={done.filter(Boolean).length}
      className="auth-scene relative h-full overflow-hidden rounded-panel bg-teal-950"
    >
      <div ref={boardRef} className="absolute inset-0">
        <div className="absolute inset-0 grid place-items-center md:pb-20">
          <div className="auth-board grid grid-cols-4">
            {BOARD.map(({ photo, time, booked }) =>
              booked ? (
                <div key={booked} className="relative aspect-4/5">
                  <div className="absolute inset-0 rounded-image border border-dashed border-teal-600" />
                  <div
                    data-auth="booked"
                    className={cx(
                      'absolute inset-0 grid place-items-center rounded-image bg-coral-500 text-ink-900 transition duration-650',
                      ready ? 'delay-500' : 'scale-50 opacity-0',
                    )}
                  >
                    <Check className="size-6 md:size-9" strokeWidth={1.5} />
                  </div>
                </div>
              ) : (
                <div
                  key={photo ?? time}
                  data-auth={photo && `slot-${photo}`}
                  className="grid aspect-4/5 place-items-center rounded-image border border-teal-800"
                >
                  {time && (
                    <span className="heading-sm text-teal-300 tabular-nums max-md:text-sm md:text-h4">
                      {time}
                    </span>
                  )}
                </div>
              ),
            )}
          </div>
        </div>

        {PHOTOS.map(({ name }, i) => (
          <div key={name} data-auth={`photo-${name}`} className="auth-photo will-change-transform">
            <div className="perspective-distant">
              <div
                className={cx(
                  'relative transition-transform duration-650 transform-3d',
                  covered && !reducedMotion && 'rotate-y-180',
                )}
                style={{ transitionDelay: `${i * 35}ms` }}
              >
                <img
                  src={`/collage/${name}.webp`}
                  alt=""
                  width={640}
                  height={800}
                  className="w-full rounded-[9%/7.2%] backface-hidden"
                />
                <div className="absolute inset-0 grid rotate-y-180 place-items-center rounded-[9%/7.2%] border border-teal-600 bg-teal-800 backface-hidden">
                  <span className="grid w-2/5 grid-cols-2 gap-[12%]">
                    <span className="col-span-2 h-1.5 rounded-full bg-teal-300" />
                    <span className="aspect-square rounded-[25%] border-2 border-teal-300" />
                    <span className="aspect-square rounded-[25%] bg-teal-300" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-teal-950 from-45% to-transparent p-8 pt-20 max-md:hidden lg:px-12 lg:pb-10">
        <Headline text={headline} />
      </div>
    </div>
  );
}
