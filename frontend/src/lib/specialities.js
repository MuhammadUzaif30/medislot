// Same fixed list as the API (docs/SPEC.md §3)
export const SPECIALITIES = [
  'General Physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatrician',
  'Neurologist',
  'Gastroenterologist',
];

export const specialityPath = (name) => `/doctors?speciality=${encodeURIComponent(name)}`;
