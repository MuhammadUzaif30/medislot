import { useMediaQuery, usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { HeroCrossfade } from './HeroCrossfade.jsx';
import { HeroFlight } from './HeroFlight.jsx';
import { HeroStatic } from './HeroStatic.jsx';

const savesData = () => navigator.connection?.saveData === true;

export function Hero() {
  const reducedMotion = usePrefersReducedMotion();
  // The footage is 16:9: on a portrait screen most of it would be cropped away
  const isWide = useMediaQuery('(min-width: 768px) and (min-aspect-ratio: 5/4)');

  if (reducedMotion) return <HeroStatic />;
  return isWide && !savesData() ? <HeroFlight /> : <HeroCrossfade />;
}
