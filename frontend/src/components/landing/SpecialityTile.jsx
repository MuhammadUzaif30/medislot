import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { imageUrl } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { plural } from '../../lib/format.js';
import { specialityPath } from '../../lib/specialities.js';
import { Skeleton } from '../ui/Skeleton.jsx';
import { SpecialityIcon } from './SpecialityIcon.jsx';

const PHOTOS = {
  'General Physician': { file: 'general', focus: 'object-[40%_50%]' },
  Gynecologist: { file: 'consultation', focus: 'object-[45%_50%]' },
  Dermatologist: { file: 'hands', focus: 'object-center' },
  Pediatrician: { file: 'family-wide', focus: 'object-[55%_50%]' },
  Neurologist: { file: 'brain', focus: 'object-[75%_50%]' },
  Gastroenterologist: { file: 'capsules', focus: 'object-center' },
};

const FROM_BELOW = { x: 0, y: 1 };
const FROM_RIGHT = { x: 1, y: 0 };

/** The side of the tile nearest the pointer, as a direction from its middle. */
function sideOf({ currentTarget, clientX, clientY }) {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const x = (clientX - left) / width - 0.5;
  const y = (clientY - top) / height - 0.5;
  return Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) };
}

/** Slides the photo in from one side and out to another. The picture itself stays still. */
function usePhotoWipe({ open, sideRef, windowRef, photoRef }) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const targets = [windowRef.current, photoRef.current];
    if (reducedMotion) {
      gsap.set(targets, { xPercent: 0, yPercent: 0 });
      gsap.set(targets[0], { autoAlpha: open ? 1 : 0 });
      return;
    }
    const { x, y } = sideRef.current;
    const away = (i) => ({ xPercent: (i ? -100 : 100) * x, yPercent: (i ? -100 : 100) * y });
    const moving = gsap.isTweening(targets[0]);
    targets.forEach((target, i) => {
      if (open && !moving) gsap.set(target, away(i));
      gsap.to(target, {
        ...(open ? { xPercent: 0, yPercent: 0 } : away(i)),
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true,
        // Otherwise a hairline of the photo can show at the tile's edge
        onComplete: open ? undefined : () => gsap.set(targets[0], { autoAlpha: 0 }),
      });
    });
    if (open) gsap.set(targets[0], { autoAlpha: 1 });
  }, [open, sideRef, windowRef, photoRef, reducedMotion]);

  useEffect(() => {
    const targets = [windowRef.current, photoRef.current];
    return () => gsap.killTweensOf(targets);
  }, [windowRef, photoRef]);
}

/**
 * A speciality that starts face down and turns over. Pointing at it, or focusing it, uncovers a
 * photo and its doctors.
 *
 * @param {object} props
 * @param {string} props.name
 * @param {object[]} [props.doctors] this speciality's doctors, once loaded
 * @param {boolean} props.dealt whether the tile has been turned over
 * @param {number} props.delay when its turn comes, in milliseconds
 * @param {boolean} props.spotlit opens the tile without a pointer, for the strip on phones
 * @param {boolean} props.hoverable whether pointing at it opens it
 */
export function SpecialityTile({ name, doctors, dealt, delay, spotlit, hoverable }) {
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const sideRef = useRef(FROM_RIGHT);
  const windowRef = useRef(null);
  const photoRef = useRef(null);
  const open = dealt && (spotlit || focused || (hoverable && pointed));
  usePhotoWipe({ open, sideRef, windowRef, photoRef });
  const photo = PHOTOS[name];

  const onPointer = (event) => {
    if (event.pointerType !== 'mouse') return;
    sideRef.current = hoverable ? sideOf(event) : FROM_RIGHT;
    setPointed(event.type === 'pointerenter');
  };

  return (
    <div className="h-full perspective-distant">
      <div
        data-dealt={dealt}
        style={{ '--delay': `${delay}ms` }}
        className="speciality-card relative h-full transform-3d"
      >
        <Link
          to={specialityPath(name)}
          data-testid={`speciality-${name.toLowerCase().replaceAll(' ', '-')}`}
          data-open={open || undefined}
          onPointerEnter={onPointer}
          onPointerLeave={onPointer}
          onFocus={({ currentTarget }) => {
            if (!currentTarget.matches(':focus-visible')) return;
            sideRef.current = FROM_BELOW;
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          className="group relative flex h-full min-h-52 flex-col overflow-hidden rounded-card border border-sand-200 bg-sand-50 p-5 backface-hidden focus-visible:-outline-offset-4 data-open:focus-visible:outline-teal-300 sm:min-h-60 sm:rounded-none sm:border-0 sm:p-6"
        >
          <span
            ref={windowRef}
            aria-hidden="true"
            className="invisible absolute inset-0 overflow-hidden bg-teal-950"
          >
            <span ref={photoRef} className="absolute inset-0">
              <img
                src={`/collage/${photo.file}.webp`}
                alt=""
                width={720}
                height={450}
                loading="lazy"
                className={cx(
                  'size-full scale-115 object-cover transition-transform duration-1000 ease-calm group-data-open:scale-100',
                  photo.focus,
                )}
              />
              <span className="absolute inset-0 bg-linear-to-br from-teal-950/80 to-transparent to-55%" />
              <span className="absolute inset-0 bg-linear-to-t from-teal-950 from-20% to-transparent to-75%" />
            </span>
          </span>

          <SpecialityIcon
            name={name}
            className="speciality-icon relative size-12 text-teal-800 transition-colors duration-320 group-data-open:text-sand-50"
          />

          <span aria-hidden="true" className="absolute top-5 right-5 flex sm:top-6 sm:right-6">
            {doctors?.slice(0, 3).map(({ _id: id, image }, i) => (
              <img
                key={id}
                src={imageUrl(image)}
                alt=""
                width={44}
                height={44}
                loading="lazy"
                style={{ transitionDelay: open ? `${120 + i * 70}ms` : '0ms' }}
                className="-ml-3 size-11 translate-y-6 scale-50 rounded-full border-2 border-sand-50 bg-sand-100 object-cover object-top opacity-0 transition duration-320 ease-calm group-data-open:translate-y-0 group-data-open:scale-100 group-data-open:opacity-100"
              />
            ))}
          </span>

          <span className="relative mt-auto transition-transform duration-320 ease-calm group-data-open:-translate-y-1">
            <span className="heading-sm block text-lg transition-colors duration-320 group-data-open:text-sand-50 lg:text-h4">
              {name}
            </span>
            <span className="mt-1 flex min-h-6 items-center justify-between text-sm text-ink-600 transition-colors duration-320 group-data-open:text-sand-100">
              {doctors ? (
                plural(doctors.length, 'doctor')
              ) : (
                <Skeleton className="h-4 w-20 rounded-full" />
              )}
              <ArrowUpRight
                aria-hidden="true"
                size={20}
                strokeWidth={1.5}
                className="-translate-x-2 translate-y-2 opacity-0 transition duration-320 ease-calm group-data-open:translate-0 group-data-open:opacity-100"
              />
            </span>
          </span>
        </Link>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid rotate-y-180 place-items-center rounded-card bg-teal-800 backface-hidden sm:rounded-none"
        >
          <span className="grid w-14 grid-cols-2 gap-2">
            <span className="col-span-2 h-1.5 rounded-full bg-teal-300" />
            <span className="aspect-square rounded-md border-2 border-teal-300" />
            <span className="aspect-square rounded-md bg-teal-300" />
          </span>
        </span>
      </div>
    </div>
  );
}
