import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { Reveal } from '../ui/Reveal.jsx';

const STEPS = [
  {
    title: 'Choose',
    body: 'Filter by speciality, then compare each doctor’s training, experience and fee.',
  },
  {
    title: 'Book',
    body: 'Pick a half-hour slot any day this week. It’s yours the moment you confirm.',
  },
  {
    title: 'Visit',
    body: 'Pay online or at the clinic, and turn up on time. If plans change, cancel in two taps.',
  },
];

export function HowItWorks() {
  const listRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.8', 'start 0.35'],
  });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const progress = reducedMotion ? 1 : drawn;

  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-title"
      className="bg-sand-100 pt-24 pb-16 lg:py-32"
    >
      <div className="container-page">
        <Reveal>
          <h2 id="how-it-works-title" className="heading-lg max-w-[18ch] text-h2">
            Three steps, and <em className="italic">none</em> of them is a phone call
          </h2>
        </Reveal>

        <ol ref={listRef} className="relative mt-12 grid gap-12 md:grid-cols-3 md:gap-8 lg:mt-20">
          {/* The line runs down the side on phones and across the top on larger screens */}
          <li
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-px bg-sand-200 md:right-0 md:bottom-auto md:h-px md:w-auto"
          >
            <motion.span
              style={{ scaleY: progress }}
              className="block size-full origin-top bg-teal-600 md:hidden"
            />
            <motion.span
              style={{ scaleX: progress }}
              className="hidden size-full origin-left bg-teal-600 md:block"
            />
          </li>
          {STEPS.map(({ title, body }, index) => (
            <li key={title} className="pl-8 md:pt-10 md:pl-0">
              <Reveal delay={index * 0.12}>
                <p
                  aria-hidden="true"
                  className="heading-lg text-[clamp(5rem,9vw,8rem)] leading-[0.8] font-normal text-teal-800"
                >
                  {index + 1}
                </p>
                <h3 className="heading-sm mt-8 text-h3">{title}</h3>
                <p className="mt-3 max-w-[34ch] text-ink-600">{body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
