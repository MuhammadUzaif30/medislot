import { useState } from 'react';
import { cx } from '../../lib/cx.js';
import { crossfade } from './crossfade.js';
import { HERO_SCENES } from './hero-scenes.js';
import { HeroImage } from './HeroImage.jsx';
import { HeroShade } from './HeroShade.jsx';
import { HeroStage } from './HeroStage.jsx';
import { usePinnedScroll } from './usePinnedScroll.js';

const focusVars = ({ focus, mobileFocus }) => ({
  '--focus': `${focus.x * 100}% ${focus.y * 100}%`,
  '--mobile-focus': `${mobileFocus.x * 100}% ${mobileFocus.y * 100}%`,
});

/** One photo per scene, for portrait screens and data-saver visitors. Wide screens get HeroFlight. */
export function HeroCrossfade() {
  const scroll = usePinnedScroll(HERO_SCENES, crossfade);
  const [firstReady, setFirstReady] = useState(false);

  return (
    <HeroStage scenes={HERO_SCENES} scroll={scroll} variant="crossfade">
      {HERO_SCENES.map((scene, index) => (
        <div
          key={scene.id}
          data-hero="layer"
          aria-hidden="true"
          className={cx('absolute inset-0', index > 0 && 'invisible opacity-0')}
        >
          <div data-hero="media" className="absolute inset-0 will-change-transform">
            {/* Later photos wait until the first has painted */}
            {(index === 0 || firstReady) && (
              <HeroImage
                name={scene.image}
                priority={index === 0}
                loading="eager"
                onLoad={index === 0 ? () => setFirstReady(true) : undefined}
                style={focusVars(scene)}
                className="absolute inset-0 size-full object-cover object-(--mobile-focus) md:object-(--focus)"
              />
            )}
            {/* Always present, because the timeline looks it up once; its photo loads later */}
            {index < HERO_SCENES.length - 1 && (
              <div
                data-hero="blur"
                className="absolute inset-0 bg-cover bg-(position:--mobile-focus) opacity-0 will-change-[opacity] md:bg-(position:--focus)"
                style={{
                  ...focusVars(scene),
                  backgroundImage: firstReady ? `url(/hero/${scene.image}-blur.webp)` : undefined,
                }}
              />
            )}
          </div>
          <HeroShade side={scene.shade} />
        </div>
      ))}
    </HeroStage>
  );
}
