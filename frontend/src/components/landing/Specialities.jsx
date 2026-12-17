import { useQuery } from '@tanstack/react-query';
import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { DURATION, EASE } from '../../lib/motion.js';
import { doctorsQuery } from '../../lib/queries.js';
import { SPECIALITIES } from '../../lib/specialities.js';
import { Reveal } from '../ui/Reveal.jsx';
import { SpecialityTile } from './SpecialityTile.jsx';

const COLUMNS = 3;
const TITLE = ['Start', 'with', 'what', 'you', 'need'];

const word = {
  hidden: { y: '115%' },
  shown: { y: 0, transition: { duration: 0.95, ease: EASE } },
};

/** Which tile the phone strip is showing: the first at one end, the last at the other. */
function useStripPosition(stripRef, enabled) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const strip = stripRef.current;
    if (!enabled) return undefined;
    const update = () => {
      const range = strip.scrollWidth - strip.clientWidth;
      const progress = range > 0 ? strip.scrollLeft / range : 0;
      const last = SPECIALITIES.length - 1;
      setIndex(Math.min(last, Math.max(0, Math.round(progress * last))));
    };
    update();
    strip.addEventListener('scroll', update, { passive: true });
    return () => strip.removeEventListener('scroll', update);
  }, [stripRef, enabled]);

  return index;
}

export function Specialities() {
  const { data: doctors } = useQuery(doctorsQuery);
  const listRef = useRef(null);
  const dealt = useInView(listRef, { once: true, amount: 0.3 });
  const isStrip = useMediaQuery('(width < 40rem)');
  const stripIndex = useStripPosition(listRef, isStrip);

  return (
    <section
      id="specialities"
      tabIndex={-1}
      aria-labelledby="specialities-title"
      className="overflow-hidden bg-sand-100 pt-24 pb-16 lg:py-32"
    >
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <motion.h2
            id="specialities-title"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ staggerChildren: 0.07 }}
            className="heading-lg text-h2 lg:max-w-[7em]"
          >
            {TITLE.map((text, i) => (
              <span key={text}>
                {/* Padding keeps descenders and the italic's overhang inside the clip */}
                <span className="-mx-[0.06em] -mb-[0.22em] inline-block overflow-clip px-[0.06em] pb-[0.22em]">
                  <motion.span variants={word} className="inline-block">
                    {i === TITLE.length - 1 ? <em className="italic">{text}</em> : text}
                  </motion.span>
                </span>{' '}
              </span>
            ))}
          </motion.h2>
          <Reveal delay={DURATION.base}>
            <p className="mt-4 max-w-[38ch] text-ink-600">
              Pick a speciality to see who is available this week, what they charge and how long
              they have practised.
            </p>
          </Reveal>
        </div>

        {/* A ruled grid on larger screens, a swipeable strip on phones */}
        <ul
          ref={listRef}
          className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-px sm:overflow-hidden sm:rounded-card sm:border sm:border-sand-200 sm:bg-sand-200 sm:px-0 lg:col-span-8"
        >
          {SPECIALITIES.map((name, i) => (
            <li key={name} className="w-52 shrink-0 snap-start sm:w-auto">
              <SpecialityTile
                name={name}
                doctors={doctors?.filter((doctor) => doctor.speciality === name)}
                dealt={dealt}
                // The turn sweeps across the grid from its top left corner
                delay={((i % COLUMNS) + Math.floor(i / COLUMNS)) * 130}
                spotlit={isStrip && i === stripIndex}
                hoverable={!isStrip}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
