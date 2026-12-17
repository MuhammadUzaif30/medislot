import { motion } from 'framer-motion';
import { cx } from '../../lib/cx.js';
import { DURATION, EASE, STAGGER } from '../../lib/motion.js';
import { DoctorCard, DoctorCardSkeleton } from './DoctorCard.jsx';

const GRID =
  'grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-y-14';

const item = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};

export function DoctorGrid({ doctors, className, ...props }) {
  return (
    <motion.ul
      initial="hidden"
      animate="shown"
      transition={{ staggerChildren: STAGGER }}
      className={cx(GRID, className)}
      {...props}
    >
      {doctors.map((doctor) => (
        <motion.li key={doctor._id} variants={item}>
          <DoctorCard doctor={doctor} />
        </motion.li>
      ))}
    </motion.ul>
  );
}

export function DoctorGridSkeleton({ count = 8 }) {
  return (
    <div className={GRID} role="status" aria-label="Loading doctors">
      {Array.from({ length: count }, (_, i) => (
        <DoctorCardSkeleton key={i} />
      ))}
    </div>
  );
}
