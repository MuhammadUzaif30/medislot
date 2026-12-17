import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';
import { COPY } from './HeroCopy.jsx';

/** Named chapters along the bottom edge; each line fills as its part of the flight plays. */
function Timeline({ scenes, activeIndex, onSelect }) {
  return (
    <ol className="flex flex-1 gap-2 md:gap-4">
      {scenes.map((scene, index) => (
        <li key={scene.id} className="flex-1">
          <button
            type="button"
            aria-label={`Scene ${index + 1} of ${scenes.length}: ${scene.label}`}
            aria-current={index === activeIndex ? 'step' : undefined}
            data-testid={`hero-progress-${index}`}
            onClick={() => onSelect(index)}
            className="group flex h-12 w-full flex-col justify-center gap-2 rounded-control text-left"
          >
            <span className="relative block h-0.5 w-full overflow-hidden rounded-full bg-sand-50/30">
              <span
                data-hero={`progress-${index}`}
                className="absolute inset-0 origin-left scale-x-0 bg-sand-50"
              />
            </span>
            <span
              className={cx(
                'hidden text-sm font-medium text-sand-50 transition-opacity duration-320 md:block',
                index !== activeIndex && 'opacity-75 group-hover:opacity-100',
              )}
            >
              {scene.label}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** The pinned frame shared by both scrolling heroes: copy, timeline and skip link. */
export function HeroStage({ scenes, scroll, variant, children }) {
  const { stageRef, active, goToScene } = scroll;
  const [entered, setEntered] = useState(false);

  // One frame in the starting position, so the opening title animates in
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const stateOf = (index) => {
    if (!entered || index > active.scene) return 'before';
    return index < active.scene ? 'after' : 'active';
  };

  return (
    // GSAP wraps the stage in a spacer, so React needs an outer element of its own to remove
    <div id="hero">
      <section
        ref={stageRef}
        aria-label="Introduction"
        data-testid="hero"
        data-variant={variant}
        data-scene={active.scene}
        className="on-dark relative h-lvh overflow-hidden bg-teal-950"
      >
        {children}

        {scenes.map((scene, index) => {
          const Copy = COPY[scene.id];
          const isActive = index === active.scene;
          return (
            <div
              key={scene.id}
              data-state={stateOf(index)}
              data-testid={`hero-scene-${index}`}
              // Tabbing to a link in a later scene brings that scene into view
              onFocus={isActive ? undefined : () => goToScene(index)}
              className={cx(
                'container-page absolute inset-x-0 top-0 h-svh pt-20 pb-24 md:pb-28',
                !isActive && 'pointer-events-none',
              )}
            >
              <div data-hero={`drift-${index}`} className="h-full">
                <Copy
                  scene={scene}
                  step={isActive ? active.step : index < active.scene ? scene.steps - 1 : 0}
                />
              </div>
            </div>
          );
        })}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-svh items-end pb-4">
          <div className="container-page pointer-events-auto flex items-center gap-4 md:gap-8">
            <Timeline scenes={scenes} activeIndex={active.scene} onSelect={goToScene} />
            <Link
              to="/#specialities"
              data-testid="hero-skip"
              className="inline-flex h-12 items-center rounded-control text-sm font-medium text-sand-50 underline decoration-sand-50/50 underline-offset-4 transition hover:decoration-sand-50"
            >
              Skip intro
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
