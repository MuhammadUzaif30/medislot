import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, CloudOff, UserRoundSearch } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from '../../lib/api.js';
import { DURATION, EASE, STAGGER } from '../../lib/motion.js';
import { doctorsQuery } from '../../lib/queries.js';
import { DoctorCard, DoctorCardSkeleton } from '../doctors/DoctorCard.jsx';
import { Button } from '../ui/Button.jsx';
import { Reveal } from '../ui/Reveal.jsx';
import { StateMessage } from '../ui/StateMessage.jsx';

const COUNT = 8;
const GRID = 'grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 lg:gap-y-14';

const item = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};

/** The most experienced doctors who are taking bookings. */
const pickTop = (doctors) =>
  doctors
    .filter((doctor) => doctor.available)
    .sort((a, b) => b.experience - a.experience)
    .slice(0, COUNT);

export function TopDoctors() {
  const { data, error, isPending, refetch } = useQuery(doctorsQuery);
  const doctors = useMemo(() => data && pickTop(data), [data]);

  return (
    <section aria-labelledby="top-doctors-title" className="py-16 lg:py-32">
      <div className="container-page">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-16">
          <div>
            <h2 id="top-doctors-title" className="heading-lg text-h2">
              Doctors with years behind them
            </h2>
            <p className="mt-4 max-w-[46ch] text-ink-600">
              Our most experienced specialists, open for booking now.
            </p>
          </div>
          <Link
            to="/doctors"
            data-testid="top-doctors-see-all"
            className="group inline-flex min-h-11 items-center gap-2 rounded-control font-medium text-teal-800 underline decoration-teal-300 underline-offset-4 hover:decoration-teal-800"
          >
            See all doctors
            <ArrowRight
              aria-hidden="true"
              size={20}
              strokeWidth={1.5}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </Reveal>

        {isPending && (
          <div className={GRID} role="status" aria-label="Loading doctors">
            {Array.from({ length: COUNT }, (_, i) => (
              <DoctorCardSkeleton key={i} />
            ))}
          </div>
        )}
        {error && (
          <StateMessage
            icon={CloudOff}
            title="The doctors didn’t load"
            data-testid="top-doctors-error"
            action={
              <Button variant="secondary" onClick={() => refetch()} data-testid="top-doctors-retry">
                Try again
              </Button>
            }
          >
            {errorMessage(error)}
          </StateMessage>
        )}
        {doctors?.length === 0 && (
          <StateMessage
            icon={UserRoundSearch}
            title="No one is taking bookings right now"
            data-testid="top-doctors-empty"
          >
            New times open every morning. Please check back soon.
          </StateMessage>
        )}
        {doctors?.length > 0 && (
          <motion.ul
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.05 }}
            transition={{ staggerChildren: STAGGER }}
            className={GRID}
          >
            {doctors.map((doctor) => (
              <motion.li key={doctor._id} variants={item}>
                <DoctorCard doctor={doctor} />
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
