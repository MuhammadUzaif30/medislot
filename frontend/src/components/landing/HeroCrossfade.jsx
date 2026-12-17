import { useState } from 'react';
import { cx } from '../../lib/cx.js';
import { crossfade } from './crossfade.js';
import { HeroImage } from './HeroImage.jsx';
import { HeroScrim } from './HeroScrim.jsx';
import { HERO_SCENES } from './hero-scenes.js';
import { HeroStage } from './HeroStage.jsx';
import { usePinnedScroll } from './usePinnedScroll.js';

const focusVars = ({ focus, mobileFocus }) => ({
  '--focus': `${focus.x * 100}% ${focus.y * 100}%`,
  '--mobile-focus': `${mobileFocus.x * 100}% ${mobileFocus.y * 100}%`,
});

function SceneMedia({ scene, priority, onReady }) {
  const position = focusVars(scene);
  const className =
    'absolute inset-0 size-full object-cover object-(--mobile-focus) md:object-(--focus)';

  if (scene.video) {
    return (
      <video
        src={scene.video}
        poster={`/hero/${scene.image}-1600.webp`}
        muted
        playsInline
        preload="auto"
        style={position}
        className={className}
      />
    );
  }
  return (
    <HeroImage
      name={scene.image}
      priority={priority}
      loading="eager"
      onLoad={onReady}
      style={position}
      className={className}
    />
  );
}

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
              <SceneMedia
                scene={scene}
                priority={index === 0}
                onReady={index === 0 ? () => setFirstReady(true) : undefined}
              />
            )}
            {/* Always present, because the timeline looks it up once; its photo loads later */}
            {!scene.video && index < HERO_SCENES.length - 1 && (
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
          <HeroScrim align={scene.align} valign={scene.valign} />
        </div>
      ))}
    </HeroStage>
  );
}
