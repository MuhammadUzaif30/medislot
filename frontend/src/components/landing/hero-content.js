/**
 * The floating photos. `wide` and `tall` say where each one drifts on landscape and portrait
 * screens: x and y from the middle of the screen (-0.5 to 0.5), size, and tilt in degrees. Bigger
 * photos are "closer", so they react more to the pointer and fly past sooner.
 */
export const PHOTOS = [
  {
    name: 'nurse',
    wide: { x: -0.395, y: -0.2, size: 0.92, tilt: -7 },
    tall: { x: -0.3, y: -0.27, size: 0.95, tilt: -7 },
  },
  {
    name: 'surgeon',
    wide: { x: 0.42, y: 0.335, size: 0.9, tilt: 6 },
    tall: { x: 0.31, y: 0.3, size: 1, tilt: 6 },
  },
  {
    name: 'stethoscope',
    wide: { x: -0.13, y: -0.4, size: 0.6, tilt: 5 },
    tall: { x: 0.1, y: -0.35, size: 0.6, tilt: 5 },
  },
  {
    name: 'family',
    wide: { x: -0.29, y: 0.37, size: 0.74, tilt: 5 },
    tall: { x: -0.32, y: 0.33, size: 0.8, tilt: 5 },
  },
  {
    name: 'xray',
    wide: { x: 0.27, y: -0.35, size: 0.7, tilt: -5 },
    tall: { x: 0.4, y: -0.22, size: 0.7, tilt: -6 },
  },
  {
    name: 'care',
    wide: { x: 0.12, y: 0.45, size: 0.55, tilt: -6 },
    tall: { x: 0, y: 0.44, size: 0.6, tilt: -4 },
  },
  {
    name: 'doctor',
    wide: { x: 0.47, y: -0.25, size: 0.5, tilt: 9 },
    tall: { x: -0.46, y: -0.04, size: 0.45, tilt: 9 },
  },
  {
    name: 'samples',
    wide: { x: -0.47, y: 0.24, size: 0.46, tilt: -10 },
    tall: { x: 0.47, y: 0.06, size: 0.42, tilt: -9 },
  },
];

/** Giant lines that slide across in alternating directions, each name followed by its photo. */
export const ROWS = [
  [
    { speciality: 'General Physician', photo: 'general' },
    { speciality: 'Gynecologist', photo: 'consultation' },
  ],
  [
    { speciality: 'Dermatologist', photo: 'hands' },
    { speciality: 'Pediatrician', photo: 'family-wide' },
  ],
  [
    { speciality: 'Neurologist', photo: 'brain' },
    { speciality: 'Gastroenterologist', photo: 'capsules' },
  ],
];

/** The calendar at the end, row by row: a photo, an open time, or the slot that gets booked. */
export const BOARD = [
  { photo: 'nurse' },
  { time: '10:00' },
  { photo: 'xray' },
  { photo: 'family' },
  { photo: 'stethoscope' },
  { photo: 'surgeon' },
  { booked: '14:30' },
  { photo: 'samples' },
  { time: '16:00' },
  { photo: 'care' },
  { photo: 'doctor' },
  { time: '18:30' },
];
