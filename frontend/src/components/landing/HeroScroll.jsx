import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Check } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';
import { startDrifting } from '../../lib/stage.js';
import { Button } from '../ui/Button.jsx';
import { BOARD, PHOTOS, ROWS } from './hero-content.js';
import { buildTimeline, playIntro } from './hero-timeline.js';

gsap.registerPlugin(ScrollTrigger);
// Phone browsers resize the viewport as their toolbar hides; re-measuring then would make the page jump
ScrollTrigger.config({ ignoreMobileResize: true });

const SCREENS = 4.25; // how far visitors scroll while the stage is pinned

function useHeroScroll() {
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const lenis = new Lenis({ autoRaf: false });
    const tick = (seconds) => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const drifters = [...stage.querySelectorAll('[data-hero="float"]')].map((element, i) => ({
      element,
      depth: PHOTOS[i].wide.size,
      weight: 1,
    }));
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * SCREENS}`,
          scrub: true, // Lenis already smooths the scrolling
          invalidateOnRefresh: true,
        },
      });
      buildTimeline(timeline, stage, drifters);
      playIntro(stage);
    }, stage);
    const stopDrifting = startDrifting(drifters);

    // Web fonts change the size of the headline, and with it where its full stop sits
    let active = true;
    document.fonts.ready.then(() => active && ScrollTrigger.refresh());

    return () => {
      active = false;
      stopDrifting();
      context.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return stageRef;
}

const picture = (name) => `/collage/${name}.webp`;

/** A line of display type behind an invisible edge, so it can slide into view. */
const Line = ({ name, children }) => (
  <span className="-mt-[0.08em] -mb-[0.22em] block overflow-y-clip pt-[0.08em] pb-[0.22em]">
    <span data-hero={name} className="block">
      {children}
    </span>
  </span>
);

function Opening() {
  return (
    <div
      data-hero="opening"
      className="container-page absolute inset-0 flex flex-col items-center justify-center text-center"
    >
      <h1 className="heading-lg text-headline whitespace-nowrap">
        <span data-hero="line-1" className="block">
          <Line name="opening-line">Your doctor,</Line>
        </span>
        <span data-hero="line-2" className="block">
          <Line name="opening-line">
            <em>on your schedule</em>
            {/* The full stop is drawn by the dot, which sits exactly here */}
            <span className="sr-only">.</span>
            <span
              data-hero="full-stop"
              aria-hidden="true"
              className="ml-[0.06em] inline-block size-[0.15em] rounded-full"
            />
          </Line>
        </span>
      </h1>
      <div data-hero="opening-extras">
        <div
          data-hero="opening-intro"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:mt-10"
        >
          <Button to="/doctors" data-testid="hero-find-doctor">
            Find a doctor
          </Button>
          <Link
            to="/#specialities"
            data-testid="hero-skip"
            className="inline-flex h-12 items-center rounded-control text-sm font-medium underline decoration-ink-400 underline-offset-4 transition hover:decoration-ink-900"
          >
            Skip intro
          </Link>
        </div>
      </div>
    </div>
  );
}

function Specialities() {
  return (
    <div
      data-hero="rows"
      aria-hidden="true"
      className="invisible absolute inset-x-0 top-1/2 flex -translate-y-1/2 -rotate-4 flex-col gap-[4svh]"
    >
      {ROWS.map((row) => (
        <div
          key={row[0].speciality}
          data-hero="row"
          className="flex w-max items-center gap-[4svh] text-slide will-change-transform"
        >
          {row.map(({ speciality, photo }, i) => (
            <span key={speciality} className="flex items-center gap-[4svh]">
              <span
                className={cx(
                  'heading-lg text-slide whitespace-nowrap',
                  i % 2 ? 'text-teal-300 italic' : 'text-sand-50',
                )}
              >
                {speciality}
              </span>
              <img
                src={picture(photo)}
                alt=""
                width={720}
                height={450}
                className="h-[0.88em] w-auto max-w-none rounded-full"
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Closing() {
  return (
    <div
      data-hero="closing"
      className="invisible container-page absolute inset-0 grid content-center items-center gap-6 pt-20 pb-4 md:grid-cols-2 md:gap-12 md:pb-0"
    >
      <div>
        <h2 className="heading-lg text-title">
          <Line name="closing-line">Everything</Line>
          <Line name="closing-line">falls into</Line>
          <Line name="closing-line">
            its <em>slot.</em>
          </Line>
        </h2>
        <p
          data-hero="closing-extra"
          className="mt-6 max-w-[38ch] text-lg text-ink-600 max-md:hidden"
        >
          Six specialities, real open times, and a booking that takes under a minute.
        </p>
        <div data-hero="closing-extra" className="mt-5 flex flex-wrap gap-3 md:mt-8">
          <Button to="/doctors" variant="accent" data-testid="hero-book">
            Book an appointment
          </Button>
          <Button
            to="/#specialities"
            variant="secondary"
            className="max-sm:hidden"
            data-testid="hero-browse-specialities"
          >
            Browse specialities
          </Button>
        </div>
      </div>

      <div aria-hidden="true" className="hero-board grid grid-cols-4 md:justify-self-end">
        {BOARD.map(({ photo, time, booked }) => {
          const base = 'grid aspect-4/5 place-items-center rounded-image';
          if (booked) {
            return (
              <div
                key={booked}
                data-hero="booked"
                className={cx(base, 'content-center gap-1 bg-coral-500 text-ink-900')}
              >
                <Check className="size-6 md:size-8" strokeWidth={1.5} />
                <span className="heading-sm text-h4 tabular-nums">{booked}</span>
                <span className="text-sm font-medium max-sm:hidden">Booked</span>
              </div>
            );
          }
          return (
            <div
              key={photo ?? time}
              data-hero="tile"
              className={cx(base, photo ? 'bg-sand-200/60' : 'border border-sand-200 bg-sand-50')}
            >
              {photo ? (
                <span data-hero={`slot-${photo}`} className="block size-full" />
              ) : (
                <span className="heading-sm text-h4 text-ink-600 tabular-nums">{time}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The landing hero: a pinned stage where type and photos move with the scroll position. */
export function HeroScroll() {
  const stageRef = useHeroScroll();
  return (
    // GSAP wraps the stage in a spacer, so React needs an outer element of its own to remove
    <div id="hero">
      <section
        ref={stageRef}
        aria-label="Introduction"
        data-testid="hero"
        className="relative h-svh overflow-hidden bg-sand-50"
      >
        <Opening />

        {/* Full size while it fills the screen, so it stays crisp; shrunk the rest of the time */}
        <div
          data-hero="dot"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -mt-[calc(50vw+50svh)] -ml-[calc(50vw+50svh)] size-[calc(100vw+100svh)] will-change-transform"
        >
          <div data-hero="dot-inner" className="relative size-full rounded-full bg-coral-500">
            <div data-hero="night" className="absolute inset-0 rounded-full bg-teal-950" />
          </div>
        </div>

        <Specialities />
        <Closing />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PHOTOS.map(({ name }) => (
            <div key={name} data-hero="photo" className="hero-photo will-change-transform">
              <div data-hero="float">
                <img
                  data-hero="picture"
                  src={picture(name)}
                  alt=""
                  width={640}
                  height={800}
                  className="w-full rounded-[9%/7.2%] shadow-lift"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
