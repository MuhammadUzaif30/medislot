/**
 * The hero, scene by scene (docs/DESIGN.md §6). Edit this list to change copy, order or framing.
 *
 * - `image`: file stem in /public/hero, produced by `npm run hero`. Wide screens show the drone
 *   flight instead and only use the first one
 * - `focus` / `mobileFocus`: the point of interest, from 0,0 (top left) to 1,1 (bottom right)
 * - `shade`: which side of the picture is darkened for the copy
 * - `steps`: how many stages the scene's own animation moves through while it is on screen
 * - `title` / `body`: text between *asterisks* is set in italic Fraunces
 */
export const HERO_SCENES = [
  {
    id: 'welcome',
    label: 'Welcome',
    image: 'angle-0',
    focus: { x: 0.65, y: 0.6 },
    mobileFocus: { x: 0.68, y: 0.62 },
    shade: 'bottom',
    steps: 1,
    title: 'MediSlot',
    body: 'Your doctor, *on your schedule*.',
  },
  {
    id: 'specialists',
    label: 'Specialists',
    image: 'angle-1',
    focus: { x: 0.5, y: 0.55 },
    mobileFocus: { x: 0.52, y: 0.55 },
    shade: 'left',
    steps: 6,
    title: 'Find the right specialist',
    body: 'Six specialities. Verified doctors. Filter in one tap.',
  },
  {
    id: 'availability',
    label: 'Availability',
    image: 'angle-2',
    focus: { x: 0.55, y: 0.55 },
    mobileFocus: { x: 0.55, y: 0.55 },
    shade: 'left',
    steps: 5,
    title: 'Real availability, *no phone calls*',
    body: 'See every open slot for the week, pick the one that fits your day, and pay online now or later.',
  },
  {
    id: 'ready',
    label: 'Book',
    image: 'angle-4',
    focus: { x: 0.45, y: 0.55 },
    mobileFocus: { x: 0.45, y: 0.58 },
    shade: 'left',
    steps: 1,
    title: 'We’re ready when *you* are.',
    cta: {
      primary: { label: 'Book an appointment', to: '/doctors' },
      secondary: { label: 'Browse specialities', to: '/#specialities' },
    },
  },
];
