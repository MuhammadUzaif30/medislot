import { motion } from 'framer-motion';
import { DURATION, EASE } from '../../lib/motion.js';

/** Fades its content up 24px, once, when 20% of it is visible. */
export function Reveal({ delay = 0, children, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: DURATION.slow, ease: EASE, delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
