import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { plural } from '../../lib/format.js';
import { DURATION, EASE, STAGGER } from '../../lib/motion.js';
import { doctorsQuery } from '../../lib/queries.js';
import { SPECIALITIES, specialityPath } from '../../lib/specialities.js';
import { Reveal } from '../ui/Reveal.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import { SpecialityIcon } from './SpecialityIcon.jsx';

const item = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};

export function Specialities() {
  const { data: doctors, isPending } = useQuery(doctorsQuery);

  return (
    <section
      id="specialities"
      tabIndex={-1}
      aria-labelledby="specialities-title"
      className="overflow-hidden bg-sand-100 pt-24 pb-16 lg:py-32"
    >
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <h2 id="specialities-title" className="heading-lg text-h2">
            Start with what you <em className="italic">need</em>
          </h2>
          <p className="mt-4 max-w-[38ch] text-ink-600">
            Pick a speciality to see who is available this week, what they charge and how long they
            have practised.
          </p>
        </Reveal>

        {/* A ruled grid on larger screens, a swipeable strip on phones */}
        <motion.ul
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: STAGGER }}
          className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-px sm:overflow-hidden sm:rounded-card sm:border sm:border-sand-200 sm:bg-sand-200 sm:px-0 lg:col-span-8"
        >
          {SPECIALITIES.map((name) => {
            const count = doctors?.filter((doctor) => doctor.speciality === name).length;
            return (
              <motion.li key={name} variants={item} className="w-52 shrink-0 snap-start sm:w-auto">
                <Link
                  to={specialityPath(name)}
                  data-testid={`speciality-${name.toLowerCase().replaceAll(' ', '-')}`}
                  className="group relative flex h-full min-h-52 flex-col rounded-card border border-sand-200 bg-sand-50 p-5 transition-colors duration-320 hover:bg-teal-50 focus-visible:-outline-offset-2 sm:min-h-60 sm:rounded-none sm:border-0 sm:p-6"
                >
                  <SpecialityIcon name={name} className="size-12 text-teal-800" />
                  <ArrowUpRight
                    aria-hidden="true"
                    size={20}
                    strokeWidth={1.5}
                    className="absolute top-6 right-6 text-teal-600 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span className="heading-sm mt-auto text-lg lg:text-h4">{name}</span>
                  <span className="mt-1 min-h-6 text-sm text-ink-600">
                    {isPending && <Skeleton className="mt-1 h-4 w-20 rounded-full" />}
                    {doctors && plural(count, 'doctor')}
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
