import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { HeroScroll } from './HeroScroll.jsx';
import { HeroStatic } from './HeroStatic.jsx';

export function Hero() {
  return usePrefersReducedMotion() ? <HeroStatic /> : <HeroScroll />;
}
