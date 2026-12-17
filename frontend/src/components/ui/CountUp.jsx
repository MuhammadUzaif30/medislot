import { animate, useInView } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { formatNumber } from '../../lib/format.js';
import { EASE } from '../../lib/motion.js';

/** Counts from 0 to `value` over 900ms the first time it is seen. */
export function CountUp({ value, ...props }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!seen || reducedMotion) return undefined;
    // Written straight to the DOM: no React render is needed on every frame
    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = formatNumber(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [seen, value, reducedMotion]);

  return (
    <span ref={ref} {...props}>
      {formatNumber(reducedMotion ? value : 0)}
    </span>
  );
}
