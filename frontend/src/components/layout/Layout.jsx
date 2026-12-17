import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';
import { DURATION, EASE } from '../../lib/motion.js';
import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';
import { ScrollManager } from './ScrollManager.jsx';

export function Layout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  // The hero is pinned with position: fixed, which a transformed parent would break
  const rise = pathname === '/' ? 0 : 8;

  return (
    <>
      <a
        href="#main"
        data-testid="skip-to-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-sand-50 px-4 py-3 text-sm font-medium text-teal-800 opacity-0 focus:translate-y-0 focus:opacity-100"
      >
        Skip to content
      </a>
      <Navbar />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          initial={{ opacity: 0, y: rise }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: DURATION.fast } }}
          transition={{ duration: DURATION.base, ease: EASE }}
        >
          <ScrollManager />
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
    </>
  );
}
