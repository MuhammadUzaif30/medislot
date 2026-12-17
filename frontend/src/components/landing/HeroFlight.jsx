import { useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { createFlipbook } from './flipbook.js';
import { HERO_SCENES } from './hero-scenes.js';
import { HeroImage } from './HeroImage.jsx';
import { HeroShade } from './HeroShade.jsx';
import { HeroStage } from './HeroStage.jsx';
import { usePinnedScroll } from './usePinnedScroll.js';

// The photo and the flight must be framed identically, or the swap between them would show
const FRAME = 'absolute inset-0 size-full object-cover object-[60%_50%]';

/** One unbroken drone shot that flies forwards and backwards with the scroll position. */
export function HeroFlight() {
  const canvasRef = useRef(null);
  const flipbookRef = useRef(null);
  const position = useRef({ value: 0 });
  const [photoReady, setPhotoReady] = useState(false);
  const [flightReady, setFlightReady] = useState(false);

  const build = useCallback((timeline) => {
    const show = () => flipbookRef.current?.show(position.current.value);
    timeline.fromTo(
      position.current,
      { value: 0 },
      { value: 1, duration: HERO_SCENES.length, onUpdate: show },
      0,
    );
  }, []);
  const scroll = usePinnedScroll(HERO_SCENES, build);

  // The flight waits for the first photo, so it never slows down what visitors see first
  useEffect(() => {
    if (!photoReady) return undefined;
    const flipbook = createFlipbook(canvasRef.current, {
      url: '/hero/flight.bin',
      onReady: () => setFlightReady(true),
    });
    flipbook.show(position.current.value);
    flipbookRef.current = flipbook;
    return () => {
      flipbookRef.current = null;
      flipbook.destroy();
      setFlightReady(false);
    };
  }, [photoReady]);

  return (
    <HeroStage scenes={HERO_SCENES} scroll={scroll} variant="flight">
      <div aria-hidden="true" data-testid="hero-flight" data-ready={flightReady}>
        <div className="hero-settle absolute inset-0">
          <HeroImage
            name={HERO_SCENES[0].image}
            priority
            onLoad={() => setPhotoReady(true)}
            className={FRAME}
          />
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className={cx(FRAME, !flightReady && 'invisible')}
          />
        </div>
        {HERO_SCENES.map((scene, index) => (
          <HeroShade key={scene.id} side={scene.shade} visible={index === scroll.active.scene} />
        ))}
      </div>
    </HeroStage>
  );
}
