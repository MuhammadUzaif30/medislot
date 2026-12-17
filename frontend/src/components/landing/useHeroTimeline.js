import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);
// Phone browsers resize the viewport as their toolbar hides; re-measuring then would make the page jump
ScrollTrigger.config({ ignoreMobileResize: true });

const SCREENS_PER_SCENE = 1; // 5 scenes, so about 500vh of scrolling
const FADE = 0.18; // the last 18% of a scene crossfades into the next
const ZOOM = 1.14;
const MAX_DRIFT = ((ZOOM - 1) / 2) * 100 * 0.95; // percent; further would expose the photo's edge

/** How far to pan, in percent, to bring the focus point towards the middle of the screen. */
const drift = (focus) => gsap.utils.clamp(-MAX_DRIFT, MAX_DRIFT, (0.5 - focus) * 50);

const focusOf = (scene) =>
  window.matchMedia('(max-width: 767px)').matches ? scene.mobileFocus : scene.focus;

/**
 * Pins the stage and ties every scene to the scroll position. One timeline unit is one scene.
 * The stage marks its parts with `data-hero="layer|media|blur|progress"`.
 */
export function useHeroTimeline(scenes) {
  const stageRef = useRef(null);
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useLayoutEffect(() => {
    const lenis = new Lenis({ autoRaf: false });
    const tick = (seconds) => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context((self) => {
      const layers = self.selector('[data-hero="layer"]');
      const media = self.selector('[data-hero="media"]');

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stageRef.current,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * SCREENS_PER_SCENE * scenes.length}`,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => {
            // The copy changes halfway through a crossfade
            const index = Math.floor(progress * scenes.length + FADE / 2);
            setActiveIndex(Math.min(index, scenes.length - 1));
          },
        },
      });

      scenes.forEach((scene, i) => {
        const isFirst = i === 0;
        const isLast = i === scenes.length - 1;
        const begin = isFirst ? 0 : i - FADE; // already moving as it fades in
        const duration = i + 1 - begin;

        if (scene.video) {
          const video = media[i].querySelector('video');
          const clip = { time: 0 };
          timeline.to(
            clip,
            {
              time: 1,
              duration,
              onUpdate: () => {
                if (video.duration) video.currentTime = clip.time * video.duration;
              },
            },
            begin,
          );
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
        if (!isFirst)
          timeline.fromTo(layers[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE }, begin);
        // Fading in a pre-blurred copy looks like a blur but animates opacity only
        const blurred = media[i].querySelector('[data-hero="blur"]');
        if (!isLast && blurred) {
          timeline.fromTo(blurred, { opacity: 0 }, { opacity: 1, duration: FADE }, i + 1 - FADE);
        }
      });

      timeline.fromTo(
        '[data-hero="progress"]',
        { scaleY: 0 },
        { scaleY: 1, duration: scenes.length },
        0,
      );
      scrollRef.current = { lenis, trigger: timeline.scrollTrigger };
    }, stageRef);

    return () => {
      scrollRef.current = null;
      context.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [scenes]);

  const goToScene = useCallback(
    (index) => {
      if (!scrollRef.current) return;
      const { lenis, trigger } = scrollRef.current;
      const progress = index === 0 ? 0 : (index + 0.3) / scenes.length;
      lenis.scrollTo(trigger.start + progress * (trigger.end - trigger.start), { duration: 1.2 });
    },
    [scenes],
  );

  return { stageRef, activeIndex, goToScene };
}
