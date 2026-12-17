import { FLIGHT } from './hero-flight.js';

const HALF_FRAME = 1 / 96;

/** Shows the frame at `time`, skipping ahead when scrolling outpaces the decoder. */
function createScrubber(video) {
  let target = 0;
  const seek = () => {
    if (video.readyState < 1 || video.seeking) return;
    if (Math.abs(video.currentTime - target) > HALF_FRAME) video.currentTime = target;
  };
  const events = ['seeked', 'loadedmetadata']; // the second catches up with scrolling done meanwhile
  events.forEach((name) => video.addEventListener(name, seek));
  return {
    show(time) {
      target = time;
      seek();
    },
    stop: () => events.forEach((name) => video.removeEventListener(name, seek)),
  };
}

/** Timeline for HeroFlight: scrub the footage, then push in on the closing photo. */
export function flight(timeline, select) {
  const { stops, push } = FLIGHT;
  const [video] = select('[data-hero="video"]');
  const footage = select('[data-hero="footage"]');
  const closing = select('[data-hero="closing"]');
  const scrubber = createScrubber(video);

  const clip = { time: 0 };
  stops.slice(1).forEach((stop, i) => {
    const from = stops[i];
    timeline.to(
      clip,
      { time: stop.time, duration: stop.at - from.at, onUpdate: () => scrubber.show(clip.time) },
      from.at,
    );
  });

  // The photos line up with the footage at both ends, so these short swaps read as a gain in sharpness
  timeline.fromTo(footage, { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0);
  timeline.fromTo(closing, { opacity: 0 }, { opacity: 1, duration: 0.08 }, stops.at(-1).at);

  // Footage and photo move together, so the push can start before the swap finishes
  timeline.fromTo(
    [video, ...select('[data-hero="closing"] img')],
    { scale: 1, transformOrigin: push.origin },
    { scale: push.scale, duration: push.to - push.from, ease: 'sine.inOut' },
    push.from,
  );

  return scrubber.stop;
}
