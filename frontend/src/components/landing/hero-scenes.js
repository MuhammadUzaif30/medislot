/**
 * The hero, scene by scene (docs/DESIGN.md §6). Edit this list to change copy, order or framing.
 *
 * - `image`: file stem in /public/hero, produced by `npm run hero`
 * - `video`: optional clip URL. When set, scrolling scrubs the clip and `image` is its poster
 * - `focus` / `mobileFocus`: the point of interest, from 0,0 (top left) to 1,1 (bottom right)
 * - `align` / `valign`: where the copy sits
 * - `body`: text between *asterisks* is set in italic Fraunces
 */
export const HERO_SCENES = [
  {
    id: 'welcome',
    image: 'angle-0',
    focus: { x: 0.65, y: 0.6 },
    mobileFocus: { x: 0.68, y: 0.62 },
    align: 'left',
    valign: 'top',
    eyebrow: 'Doctor appointments, simplified',
    title: 'MediSlot',
    body: 'Your doctor, *on your schedule*. Book trusted specialists in under a minute.',
  },
  {
    id: 'specialists',
    image: 'angle-1',
    focus: { x: 0.5, y: 0.55 },
    mobileFocus: { x: 0.52, y: 0.55 },
    align: 'left',
    valign: 'center',
    title: 'Find the right specialist',
    body: 'Six specialities. Verified doctors. Filter in one tap.',
  },
  {
    id: 'availability',
    image: 'angle-2',
    focus: { x: 0.55, y: 0.55 },
    mobileFocus: { x: 0.55, y: 0.55 },
    align: 'right',
    valign: 'center',
    title: 'Real availability, no phone calls',
    body: 'See every open slot for the week and pick the one that fits your day.',
  },
  {
    id: 'booking',
    image: 'angle-3',
    focus: { x: 0.45, y: 0.6 },
    mobileFocus: { x: 0.42, y: 0.6 },
    align: 'left',
    valign: 'center',
    title: 'Book in seconds. Pay securely.',
    body: 'Confirm your slot and pay online with Stripe — now or later from your appointments.',
  },
  {
    id: 'ready',
    image: 'angle-4',
    focus: { x: 0.45, y: 0.55 },
    mobileFocus: { x: 0.45, y: 0.58 },
    align: 'left',
    valign: 'bottom',
    title: 'We’re ready when you are.',
    cta: {
      primary: { label: 'Book an appointment', to: '/doctors' },
      secondary: { label: 'Browse specialities', to: '/#specialities' },
    },
  },
];
