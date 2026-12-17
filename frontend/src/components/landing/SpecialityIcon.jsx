// Drawn for MediSlot on a 48px grid, matching Lucide's thin, round-ended line style. The `icon-*`
// parts move while their tile is open (index.css)
const PATHS = {
  // Stethoscope
  'General Physician': (
    <>
      <path d="M13 7H9.5v11a9.5 9.5 0 0 0 19 0V7H25" />
      <path d="M19 27.500v5.500a8.5 8.5 0 0 0 17 0v-4" />
      <g className="icon-beat">
        <circle cx="36" cy="24.5" r="4.5" />
        <path d="M36 24.500h.01" />
      </g>
    </>
  ),
  // Mother and child
  Gynecologist: (
    <>
      <circle cx="22" cy="10" r="5" />
      <path d="M22 19c-6.5 0-10 4.5-10 11v11h17" />
      <path d="M22 19c5.5 0 8.5 3.5 9 8.5" />
      <path d="M29 41c5 0 8.5-3 8.5-7s-3.2-6.7-7-6.700c-3.9 0-6.5 2.4-6.5 5.7" />
      <circle cx="31" cy="34" r="1.5" className="icon-beat" />
    </>
  ),
  // Skin layers and a hair
  Dermatologist: (
    <>
      <path className="icon-ripple" d="M6 21c6-4 12 4 18 0s12 4 18 0" />
      <path className="icon-ripple" d="M6 30c6-4 12 4 18 0s12 4 18 0" />
      <path className="icon-ripple" d="M6 39c6-4 12 4 18 0s12 4 18 0" />
      <path d="M26 20c-1-6 1.5-10 6.5-13" />
      <path
        className="icon-drip"
        d="M13 8.500c2 2.6 3 4 3 5.500a3 3 0 0 1-6 0c0-1.5 1-2.9 3-5.500Z"
      />
    </>
  ),
  // Teddy bear
  Pediatrician: (
    <g className="icon-nod">
      <path d="M15.3 13.200a5.5 5.5 0 1 0-5.6 7.200M32.7 13.200a5.5 5.5 0 1 1 5.6 7.2" />
      <circle cx="24" cy="26" r="15" />
      <path className="icon-blink" d="M18.5 23h.01M29.5 23h.01" strokeWidth="2.5" />
      <path d="M24 28.500c-3 0-5 1.8-5 4.200s2 4.3 5 4.3 5-1.9 5-4.3-2-4.2-5-4.200Z" />
      <path d="M22.8 32h2.4" />
    </g>
  ),
  // Brain, seen from above
  Neurologist: (
    <>
      <path
        className="icon-left"
        d="M24 10.500C22.5 7.5 16 7 14.5 12c-4 .5-6 4-4.7 7.300C6.3 21.5 6.3 27 9.7 29c-1.2 4 1.8 7.5 5.3 7.5 1.5 5 7.5 5 9 1.5"
      />
      <path
        className="icon-right"
        d="M24 10.500c1.5-3 8-3.5 9.5 1.5 4 .5 6 4 4.7 7.3 3.5 2.2 3.5 7.7.1 9.7 1.2 4-1.8 7.5-5.3 7.5-1.5 5-7.5 5-9 1.5"
      />
      <path d="M24 10.500V38" />
      <path className="icon-left" d="M17 18.500c3 0 4 2 4 4M14.5 28c2.5-1.5 5-.5 6 1.500" />
      <path className="icon-right" d="M31 18.500c-3 0-4 2-4 4M33.5 28c-2.5-1.5-5-.5-6 1.5" />
    </>
  ),
  // Stomach
  Gastroenterologist: (
    <g className="icon-churn">
      <path d="M19 6v7.500c0 3-2 4.5-4 6.5" />
      <path d="M26 6v6c0 2 1.2 3 3 3 6 0 10.5 4.5 10.5 11.5 0 8.5-6 14.5-14 14.5-5 0-7.5-2.5-10-2.5-2 0-3 1-3 3.500H7.500c0-6 2.5-9.5 7-9.5 4 0 6 2 9 2 3.5 0 5.5-2 5.5-5s-2-4.5-4.5-4.5" />
    </g>
  ),
};

export function SpecialityIcon({ name, className }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
