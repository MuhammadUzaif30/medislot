import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);
// Phone browsers resize the viewport as their toolbar hides; re-measuring then would make the page jump
ScrollTrigger.config({ ignoreMobileResize: true });

const SCREENS_PER_SCENE = 1.1; // 4 scenes, so about 440vh of scrolling
const COPY_LEAD = 0.09; // the copy changes slightly before a scene officially begins

/** Which scene is on screen, and how far its own animation has got. */
function locate(progress, scenes) {
  const position = progress * scenes.length + COPY_LEAD;
  const scene = Math.min(Math.floor(position), scenes.length - 1);
  // The last stage is reached early, so it can be read before the scene leaves
  const within = Math.min((position - scene) / 0.82, 0.999);
  return { scene, step: Math.floor(within * scenes[scene].steps) };
}

/**
 * Pins the stage for the length of `scenes` and ties a timeline to the scroll position. One
 * timeline unit is one scene. Lenis already smooths the scrolling, so the timeline follows it
 * directly; smoothing twice feels like lag.
 *
 * @param {object[]} scenes
 * @param {(timeline: gsap.core.Timeline, select: (selector: string) => Element[]) => void} build
 *   adds the tweens. Must be a stable reference.
 */
export function usePinnedScroll(scenes, build) {
  const stageRef = useRef(null);
  const scrollRef = useRef(null);
  const [active, setActive] = useState({ scene: 0, step: 0 });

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
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => {
            const next = locate(progress, scenes);
            setActive((now) => (now.scene === next.scene && now.step === next.step ? now : next));
          },
        },
      });
      build(timeline, self.selector);

      scenes.forEach((_, i) => {
        // Copy keeps drifting up a little while it is on screen, so it never sits dead still
        timeline.fromTo(
          self.selector(`[data-hero="drift-${i}"]`),
          { y: i === 0 ? 0 : 36 },
          { y: -36, duration: 1 },
          i,
        );
        timeline.fromTo(
          self.selector(`[data-hero="progress-${i}"]`),
          { scaleX: 0 },
          { scaleX: 1, duration: 1 },
          i,
        );
      });
      scrollRef.current = { lenis, trigger: timeline.scrollTrigger };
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
      const progress = index === 0 ? 0 : (index + 0.4) / scenes.length;
      lenis.scrollTo(trigger.start + progress * (trigger.end - trigger.start), { duration: 1.6 });
    },
    [scenes],
  );

  return { stageRef, active, goToScene };
}
