import gsap from 'gsap';
import { PHOTOS } from './hero-content.js';

// The story, in scroll order. Positions are in arbitrary units; END is the length of the pin.
//   0    the headline, photos floating around it
//   0.2  the camera moves in: photos fly past and the headline's full stop swallows the screen
//   2    specialities slide across the dark
//   5.4  the dark shrinks back to a dot, which lands in the calendar as the booked slot
//   5.8  photos tumble into the other slots
export const END = 8.9;

const isTall = () => window.innerHeight > window.innerWidth;
const placeOf = (photo) => (isTall() ? photo.tall : photo.wide);

/** Where an element's centre sits, relative to the stage's centre. Transforms don't affect it. */
function centreOf(element, stage) {
  let x = element.offsetWidth / 2 - stage.offsetWidth / 2;
  let y = element.offsetHeight / 2 - stage.offsetHeight / 2;
  for (let node = element; node && node !== stage; node = node.offsetParent) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

/** Everything that follows the scroll position. `floating.weight` fades the idle drift out. */
export function buildTimeline(timeline, stage, floating) {
  const one = (name) => stage.querySelector(`[data-hero="${name}"]`);
  const all = (name) => [...stage.querySelectorAll(`[data-hero="${name}"]`)];
  const W = () => stage.offsetWidth;
  const H = () => stage.offsetHeight;

  // The photos fly past
  all('photo').forEach((element, i) => {
    const photo = PHOTOS[i];
    const at = () => placeOf(photo);
    const leave = 0.2 + (1 - photo.wide.size) * 0.7;
    timeline.fromTo(
      element,
      {
        x: () => at().x * W(),
        y: () => at().y * H(),
        scale: () => at().size,
        rotation: () => at().tilt,
        autoAlpha: 1,
      },
      {
        x: () => at().x * W() * 3.4,
        y: () => at().y * H() * 3.4,
        scale: () => at().size * 2.4,
        rotation: () => at().tilt * 2.5,
        duration: 1.9,
        ease: 'power2.in',
      },
      leave,
    );

    // … and come back to fall into their slots
    const slot = one(`slot-${photo.name}`);
    const side = i % 2 ? 1 : -1;
    timeline.fromTo(
      element,
      {
        x: () => centreOf(slot, stage).x + side * W() * 0.22,
        y: () => -H() * 0.5 - element.offsetHeight,
        scale: 0.95,
        rotation: side * (35 + i * 6),
      },
      {
        x: () => centreOf(slot, stage).x,
        y: () => centreOf(slot, stage).y,
        scale: () => slot.offsetWidth / element.offsetWidth,
        rotation: 0,
        duration: 1.7,
        ease: 'power3.out',
        immediateRender: false,
      },
      5.55 + i * 0.17,
    );
  });
  timeline.to(floating, { weight: 0, duration: 1 }, 0.2);

  // The headline drifts apart while its full stop grows over it
  const full = one('full-stop');
  const dot = one('dot');
  const booked = one('booked');
  timeline.to(one('line-1'), { xPercent: -9, duration: 1.9, ease: 'power1.in' }, 0.2);
  timeline.to(one('line-2'), { xPercent: 9, duration: 1.9, ease: 'power1.in' }, 0.2);
  timeline.to(one('opening-extras'), { autoAlpha: 0, y: -24, duration: 0.5 }, 0.2);
  timeline.fromTo(
    dot,
    {
      x: () => centreOf(full, stage).x,
      y: () => centreOf(full, stage).y,
      scale: () => full.offsetWidth / dot.offsetWidth,
    },
    { x: 0, y: 0, scale: 1, duration: 1.8, ease: 'power3.in' },
    0.3,
  );
  // A dark disc grows inside it, so the colour change is an edge passing by rather than a muddy blend
  timeline.fromTo(one('night'), { scale: 0 }, { scale: 1, duration: 1.2, ease: 'power2.in' }, 1);
  timeline.set(one('opening'), { autoAlpha: 0 }, 2.15);

  // Specialities, sliding in alternating directions
  const rows = one('rows');
  timeline.fromTo(rows, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 2.1);
  all('row').forEach((row, i) => {
    const past = () => -(row.offsetWidth - W() * 0.55);
    const before = () => W() * 0.5;
    const toLeft = i % 2 === 0;
    timeline.fromTo(
      row,
      { x: toLeft ? before : past },
      { x: toLeft ? past : before, duration: 4 },
      1.8,
    );
  });
  timeline.to(rows, { autoAlpha: 0, scale: 0.9, duration: 0.4 }, 5.3);

  // The dark becomes the booked slot
  timeline.to(one('night'), { scale: 0, duration: 1, ease: 'power1.in' }, 5.6);
  timeline.to(
    dot,
    {
      x: () => centreOf(booked, stage).x,
      y: () => centreOf(booked, stage).y,
      scale: () => (booked.offsetWidth * 0.8) / dot.offsetWidth,
      duration: 1.5,
      ease: 'power3.out',
    },
    5.5,
  );
  timeline.fromTo(one('closing'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 5.7);
  timeline.fromTo(
    all('closing-line'),
    { yPercent: 130 },
    { yPercent: 0, duration: 1, stagger: 0.18, ease: 'power3.out' },
    5.95,
  );
  timeline.fromTo(
    all('closing-extra'),
    { autoAlpha: 0, y: 24 },
    { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out' },
    7.2,
  );
  timeline.fromTo(
    all('tile'),
    { autoAlpha: 0, scale: 0.8 },
    { autoAlpha: 1, scale: 1, duration: 0.7, stagger: 0.05, ease: 'power2.out' },
    6,
  );
  timeline.fromTo(
    booked,
    { autoAlpha: 0, scale: 0.6 },
    { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power2.out' },
    6.7,
  );
  timeline.set(dot, { autoAlpha: 0 }, 7.3);
  timeline.set({}, {}, END);
}

/** The opening: photos fan out from the middle, the headline rises and the full stop lands. */
export function playIntro(stage) {
  const pictures = [...stage.querySelectorAll('[data-hero="picture"]')];
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.fromTo(
    pictures,
    {
      x: (i) => (-placeOf(PHOTOS[i]).x * stage.offsetWidth) / placeOf(PHOTOS[i]).size,
      y: (i) => (-placeOf(PHOTOS[i]).y * stage.offsetHeight) / placeOf(PHOTOS[i]).size,
      scale: 0.4,
      rotation: (i) => (i % 2 ? 24 : -24),
      opacity: 0,
    },
    { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.5, stagger: 0.06 },
    0.1,
  );
  intro.fromTo(
    stage.querySelectorAll('[data-hero="opening-line"]'),
    { yPercent: 130 },
    { yPercent: 0, duration: 1.1, stagger: 0.12 },
    0.35,
  );
  intro.fromTo(
    stage.querySelector('[data-hero="dot-inner"]'),
    { scale: 0 },
    { scale: 1, duration: 0.5 },
    1.2,
  );
  intro.fromTo(
    stage.querySelector('[data-hero="opening-intro"]'),
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.8 },
    0.9,
  );
  return intro;
}

/** Keeps the photos gently adrift and leaning away from the pointer. Returns a cleanup function. */
export function startFloating(stage, floating) {
  const layers = [...stage.querySelectorAll('[data-hero="float"]')].map((element, i) => ({
    x: gsap.quickSetter(element, 'x', 'px'),
    y: gsap.quickSetter(element, 'y', 'px'),
    rotation: gsap.quickSetter(element, 'rotation', 'deg'),
    depth: PHOTOS[i].wide.size,
    phase: i * 1.7,
  }));
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const onMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  };
  let resting = false;
  const tick = (time, delta) => {
    const { weight } = floating;
    if (weight === 0 && resting) return;
    resting = weight === 0;
    const follow = 1 - Math.exp(-delta / 180);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    layers.forEach(({ x, y, rotation, depth, phase }) => {
      x((Math.sin(time * 0.5 + phase) * 8 - eased.x * 90 * depth) * weight);
      y((Math.cos(time * 0.7 + phase) * 12 - eased.y * 70 * depth) * weight);
      rotation(Math.sin(time * 0.4 + phase) * 1.6 * weight);
    });
  };
  window.addEventListener('pointermove', onMove);
  gsap.ticker.add(tick);
  return () => {
    window.removeEventListener('pointermove', onMove);
    gsap.ticker.remove(tick);
  };
}
