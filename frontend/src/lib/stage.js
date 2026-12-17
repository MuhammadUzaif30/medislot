import gsap from 'gsap';

// Shared by the animated stages: the landing hero and the login and register pages

/** Where an element's centre sits, relative to the stage's centre. Transforms don't affect it. */
export function centreOf(element, stage) {
  let x = element.offsetWidth / 2 - stage.offsetWidth / 2;
  let y = element.offsetHeight / 2 - stage.offsetHeight / 2;
  for (let node = element; node && node !== stage; node = node.offsetParent) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

/**
 * Keeps elements gently adrift and leaning away from the pointer.
 *
 * @param {{ element: Element, depth: number, weight: number }[]} drifters `depth` is how strongly
 *   each reacts to the pointer. `weight` can be tweened: 1 drifts freely, 0 holds still
 * @returns {() => void} cleanup
 */
export function startDrifting(drifters) {
  const layers = drifters.map((drifter, i) => ({
    drifter,
    x: gsap.quickSetter(drifter.element, 'x', 'px'),
    y: gsap.quickSetter(drifter.element, 'y', 'px'),
    rotation: gsap.quickSetter(drifter.element, 'rotation', 'deg'),
    phase: i * 1.7,
    resting: false,
  }));
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const onMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  };
  const tick = (time, delta) => {
    const follow = 1 - Math.exp(-delta / 180);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    layers.forEach((layer) => {
      const { depth, weight } = layer.drifter;
      if (weight === 0 && layer.resting) return;
      layer.resting = weight === 0;
      layer.x((Math.sin(time * 0.5 + layer.phase) * 8 - eased.x * 90 * depth) * weight);
      layer.y((Math.cos(time * 0.7 + layer.phase) * 12 - eased.y * 70 * depth) * weight);
      layer.rotation(Math.sin(time * 0.4 + layer.phase) * 1.6 * weight);
    });
  };
  window.addEventListener('pointermove', onMove);
  gsap.ticker.add(tick);
  return () => {
    window.removeEventListener('pointermove', onMove);
    gsap.ticker.remove(tick);
  };
}
