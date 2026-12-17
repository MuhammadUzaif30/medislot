import gsap from 'gsap';
import { HERO_SCENES } from './hero-scenes.js';

const FADE = 0.18; // the last 18% of a scene crossfades into the next
const ZOOM = 1.14;
const MAX_DRIFT = ((ZOOM - 1) / 2) * 100 * 0.95; // percent; further would expose the photo's edge

/** How far to pan, in percent, to bring the focus point towards the middle of the screen. */
const drift = (focus) => gsap.utils.clamp(-MAX_DRIFT, MAX_DRIFT, (0.5 - focus) * 50);

const focusOf = (scene) =>
  window.matchMedia('(max-width: 767px)').matches ? scene.mobileFocus : scene.focus;

/** Timeline for HeroCrossfade: a slow zoom on each photo, then a fade into the next. */
export function crossfade(timeline, select) {
  const layers = select('[data-hero="layer"]');
  const media = select('[data-hero="media"]');

  HERO_SCENES.forEach((scene, i) => {
    const isFirst = i === 0;
    const isLast = i === HERO_SCENES.length - 1;
    const begin = isFirst ? 0 : i - FADE; // already moving as it fades in
    const duration = i + 1 - begin;

    if (scene.video) {
      const video = media[i].querySelector('video');
      const clip = { time: 0 };
      const onUpdate = () => {
        if (video.duration) video.currentTime = clip.time * video.duration;
      };
      timeline.to(clip, { time: 1, duration, onUpdate }, begin);
    } else {
      timeline.fromTo(
        media[i],
        { scale: 1, xPercent: 0, yPercent: 0 },
        {
          scale: ZOOM,
          xPercent: () => drift(focusOf(scene).x),
          yPercent: () => drift(focusOf(scene).y),
          duration,
        },
        begin,
      );
    }
    if (!isFirst) {
      timeline.fromTo(layers[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE }, begin);
    }
    // Fading in a pre-blurred copy looks like a blur but animates opacity only
    const blurred = media[i].querySelector('[data-hero="blur"]');
    if (!isLast && blurred) {
      timeline.fromTo(blurred, { opacity: 0 }, { opacity: 1, duration: FADE }, i + 1 - FADE);
    }
  });
}
