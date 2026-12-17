import { useState } from 'react';
import { cx } from '../../lib/cx.js';
import { flight } from './flight.js';
import { FLIGHT, FLIGHT_SCENES } from './hero-flight.js';
import { HeroImage } from './HeroImage.jsx';
import { HeroScrim } from './HeroScrim.jsx';
import { HeroStage } from './HeroStage.jsx';
import { useFlightVideo } from './useFlightVideo.js';
import { usePinnedScroll } from './usePinnedScroll.js';

// Photos and footage must be framed identically, or the swaps between them would show
const FRAME = 'absolute inset-0 size-full object-cover object-[60%_50%]';

/** One unbroken drone shot that flies forwards and backwards with the scroll position. */
export function HeroFlight() {
  const scroll = usePinnedScroll(FLIGHT_SCENES, flight);
  const [openingReady, setOpeningReady] = useState(false);
  const { videoRef, ready } = useFlightVideo(openingReady);

  return (
    <HeroStage scenes={FLIGHT_SCENES} scroll={scroll} variant="flight">
      <div aria-hidden="true" data-testid="hero-flight" data-ready={ready}>
        <HeroImage
          name={FLIGHT.openingPhoto}
          priority
          onLoad={() => setOpeningReady(true)}
          className={FRAME}
        />
        <div data-hero="footage" className="absolute inset-0 opacity-0">
          <video
            ref={videoRef}
            data-hero="video"
            muted
            playsInline
            tabIndex={-1}
            className={cx(FRAME, 'will-change-transform', !ready && 'invisible')}
          />
        </div>
        <div data-hero="closing" className="absolute inset-0 opacity-0">
          {/* Rendered from the start, because the timeline looks it up once */}
          <HeroImage
            name={FLIGHT.closingPhoto}
            loading="eager"
            fetchpriority="low"
            sizes={`${FLIGHT.push.scale * 100}vw`}
            className={cx(FRAME, 'will-change-transform')}
          />
        </div>
        {FLIGHT_SCENES.map((scene, index) => (
          <div
            key={scene.id}
            className={cx(
              'absolute inset-0 transition-opacity duration-650',
              index !== scroll.activeIndex && 'opacity-0',
            )}
          >
            <HeroScrim align={scene.align} valign={scene.valign} />
          </div>
        ))}
      </div>
    </HeroStage>
  );
}
