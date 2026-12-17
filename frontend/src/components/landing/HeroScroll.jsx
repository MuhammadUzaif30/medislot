import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';
import { Emphasis } from './Emphasis.jsx';
import { HeroCta } from './HeroCta.jsx';
import { HeroScrim } from './HeroScrim.jsx';
import { HeroImage } from './HeroImage.jsx';
import { HERO_SCENES } from './hero-scenes.js';
import { useHeroTimeline } from './useHeroTimeline.js';

const WORD_DELAY_MS = 60;

const VALIGN = {
  top: 'justify-start pt-28 lg:pt-32',
  center: 'justify-center',
  bottom: 'justify-end pb-24 lg:pb-28',
};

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

function SceneCopy({ scene, index, active, onFocus }) {
  const Title = index === 0 ? 'h1' : 'h2';
  const words = scene.title.split(' ');
  const afterTitle = words.length * WORD_DELAY_MS + 80;

  return (
    <div
      data-active={active}
      data-testid={`hero-scene-${index}`}
      onFocus={onFocus}
      className={cx(
        'container-page absolute inset-0 flex h-svh flex-col max-md:pr-14',
        // On phones the middle scenes sit low, clear of the building
        scene.valign === 'center'
          ? 'justify-end pb-24 md:justify-center md:pb-0'
          : VALIGN[scene.valign],
        !active && 'pointer-events-none',
      )}
    >
      <div
        className={cx(
          'max-w-[30rem] lg:max-w-[46rem]',
          scene.align === 'right' && 'md:ml-auto lg:max-w-[36rem]',
        )}
      >
        {scene.eyebrow && <p className="hero-line label mb-5 text-sand-50">{scene.eyebrow}</p>}
        <Title
          className={cx(
            'heading-lg text-sand-50',
            index === 0
              ? 'text-hero tracking-[-0.03em]'
              : 'text-[clamp(2.5rem,1.6rem+3.8vw,4.75rem)] leading-none',
          )}
        >
          {words.map((word, i) => (
            <span key={i}>
              <span
                className="hero-line inline-block"
                style={{ '--delay': `${i * WORD_DELAY_MS}ms` }}
              >
                {word}
              </span>{' '}
            </span>
          ))}
        </Title>
        {scene.body && (
          <p
            className="hero-line mt-6 max-w-[36ch] text-lg text-balance text-sand-100"
            style={{ '--delay': `${afterTitle}ms` }}
          >
            <Emphasis text={scene.body} />
          </p>
        )}
        {scene.cta && (
          <div className="hero-line mt-8" style={{ '--delay': `${afterTitle}ms` }}>
            <HeroCta cta={scene.cta} />
          </div>
        )}
      </div>
    </div>
  );
}

function ProgressRail({ scenes, activeIndex, onSelect }) {
  return (
    <div className="absolute top-0 right-2 flex h-svh items-center lg:right-5">
      <div className="relative">
        <div className="absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-sand-50/35">
          <div data-hero="progress" className="size-full origin-top scale-y-0 bg-sand-50" />
        </div>
        <ol>
          {scenes.map((scene, index) => (
            <li key={scene.id}>
              <button
                type="button"
                aria-label={`Scene ${index + 1} of ${scenes.length}: ${scene.title}`}
                aria-current={index === activeIndex ? 'step' : undefined}
                data-testid={`hero-progress-${index}`}
                onClick={() => onSelect(index)}
                className="group grid h-14 w-11 place-items-center rounded-control"
              >
                <span
                  className={cx(
                    'h-0.5 rounded-full bg-sand-50 transition duration-320',
                    index === activeIndex
                      ? 'w-5'
                      : 'w-5 scale-x-40 opacity-70 group-hover:scale-x-70 group-hover:opacity-100',
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** The pinned scroll scene. Reduced-motion visitors get HeroStatic instead. */
export function HeroScroll() {
  const { stageRef, activeIndex, goToScene } = useHeroTimeline(HERO_SCENES);
  const [firstReady, setFirstReady] = useState(false);

  return (
    // GSAP wraps the stage in a spacer, so React needs an outer element of its own to remove
    <div id="hero">
      <section
        ref={stageRef}
        aria-label="Introduction"
        data-testid="hero"
        data-scene={activeIndex}
        className="on-dark relative h-lvh overflow-hidden bg-teal-950"
      >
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

        {HERO_SCENES.map((scene, index) => (
          <SceneCopy
            key={scene.id}
            scene={scene}
            index={index}
            active={index === activeIndex}
            // Tabbing to a link in a later scene brings that scene into view
            onFocus={index === activeIndex ? undefined : () => goToScene(index)}
          />
        ))}

        <ProgressRail scenes={HERO_SCENES} activeIndex={activeIndex} onSelect={goToScene} />

        <div className="container-page pointer-events-none absolute inset-x-0 top-0 flex h-svh items-end justify-end pb-5">
          <Link
            to="/#specialities"
            data-testid="hero-skip"
            className="pointer-events-auto inline-flex h-11 items-center rounded-control px-3 text-sm font-medium text-sand-50 underline decoration-sand-50/50 underline-offset-4 transition hover:decoration-sand-50"
          >
            Skip intro
          </Link>
        </div>
      </section>
    </div>
  );
}
