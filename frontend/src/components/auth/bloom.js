import gsap from 'gsap';

/**
 * The booked slot bursting open to fill the screen after logging in. Measure first, play later: by
 * the time the API has answered, the page with the slot on it is already on its way out.
 *
 * @returns {() => void} plays the animation over whatever page is showing
 */
export function prepareBloom() {
  const slot = document.querySelector('[data-auth="booked"]');
  if (!slot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const { left, top, width, height } = slot.getBoundingClientRect();

  return () => {
    const size = (window.innerWidth + window.innerHeight) * 2;
    const layers = ['bg-coral-500', 'bg-teal-950'].map((colour) => {
      const disc = document.createElement('div');
      disc.className = `pointer-events-none fixed z-50 rounded-full ${colour}`;
      disc.setAttribute('aria-hidden', 'true');
      Object.assign(disc.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${left + width / 2 - size / 2}px`,
        top: `${top + height / 2 - size / 2}px`,
      });
      document.body.append(disc);
      return disc;
    });
    gsap
      .timeline({ onComplete: () => layers.forEach((disc) => disc.remove()) })
      .fromTo(layers, { scale: 0 }, { scale: 1, duration: 0.75, stagger: 0.12, ease: 'power2.in' })
      .set(layers[0], { autoAlpha: 0 })
      .to(layers[1], { opacity: 0, duration: 0.5, ease: 'power2.out' });
  };
}
