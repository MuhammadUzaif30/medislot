import { HERO_SCENES } from './hero-scenes.js';

/**
 * The desktop hero: one continuous drone shot, scrubbed by scrolling. Positions (`at`, `from`, `to`)
 * are in scenes, so 1.25 is a quarter of the way through the second scene.
 *
 * `npm run hero:flight` builds the footage from assets-raw/hero/video. Its first frame lines
 * up with angle-0 and its last with angle-2, to within a few pixels, so the sharp photos can stand in at both ends.
 */
export const FLIGHT = {
  sources: [
    { src: '/hero/flight.mp4', type: 'video/mp4; codecs="avc1.640032"' },
    { src: '/hero/flight.webm', type: 'video/webm; codecs="vp9"' },
  ],
  openingPhoto: 'angle-0',
  closingPhoto: 'angle-2',
  // Which second of footage shows at which scroll position
  stops: [
    { at: 0, time: 0 },
    { at: 1.3, time: 3 }, // arrives at the courtyard side
    { at: 2.35, time: 5.97 }, // arrives at the corner
  ],
  // After the footage, the camera keeps moving in on the main entrance
  push: { from: 2.3, to: 5, scale: 1.9, origin: '20% 44%' },
};

// The entrance ends up on the left of the frame, so the later copy moves to the right
const PLACEMENT = {
  booking: { align: 'right' },
  ready: { align: 'right' },
};

export const FLIGHT_SCENES = HERO_SCENES.map((scene) => ({ ...scene, ...PLACEMENT[scene.id] }));
