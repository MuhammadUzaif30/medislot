import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);
// Phone browsers resize the viewport as their toolbar hides; re-measuring then would make the page jump
ScrollTrigger.config({ ignoreMobileResize: true });

const SCREENS_PER_SCENE = 1; // 5 scenes, so about 500vh of scrolling
const COPY_LEAD = 0.09; // the copy changes slightly before a scene officially begins

/**
 * Pins the stage for the length of `scenes` and scrubs a timeline with the scroll position. One
 * timeline unit is one scene.
 *
 * @param {object[]} scenes
 * @param {(timeline: gsap.core.Timeline, select: (selector: string) => Element[]) => (() => void) | void} build
 *   adds the tweens and may return a cleanup function. Must be a stable reference.
 */
export function usePinnedScroll(scenes, build) {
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
            const index = Math.floor(progress * scenes.length + COPY_LEAD);
            setActiveIndex(Math.min(index, scenes.length - 1));
          },
        },
      });
      const cleanUp = build(timeline, self.selector);
      timeline.fromTo(
        '[data-hero="progress"]',
        { scaleY: 0 },
        { scaleY: 1, duration: scenes.length },
        0,
      );
      scrollRef.current = { lenis, trigger: timeline.scrollTrigger };
      return cleanUp; // GSAP calls this when the context is reverted
    }, stageRef);

    return () => {
      scrollRef.current = null;
      context.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [scenes, build]);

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
