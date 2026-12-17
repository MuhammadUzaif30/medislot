// Draws flat, brand-coloured doctor portraits as 4:5 SVGs. No photos, fonts or network needed.

const SKIN = {
  1: { base: '#E3B48F', shade: '#CF9A74', blush: '#D98F72' },
  2: { base: '#C98F67', shade: '#B27850', blush: '#BC7354' },
};
const HAIR = {
  black: { base: '#26211F', light: '#3A322E' },
  brown: { base: '#4C342A', light: '#654739' },
  grey: { base: '#8B8782', light: '#A9A59F' },
  teal: { base: '#16726D', light: '#2B8A84' },
  sand: { base: '#CDB38C', light: '#DCC7A6' },
  deep: { base: '#0E4F4C', light: '#1C625E' },
};
const BACKDROP = {
  sand: { wall: '#F3ECE1', arch: '#E6DAC6' },
  teal: { wall: '#CFE5E1', arch: '#A9D3CD' },
  tint: { wall: '#E8F4F2', arch: '#D3E8E4' },
};
const INK = '#142120';

const HIJAB = {
  back: (h) =>
    `<path d="M200 92c-72 0-104 52-104 122 0 62 6 108-12 168h232c-18-60-12-106-12-168 0-70-32-122-104-122Z" fill="${h.base}"/>`,
  front: (h) => `
    <path fill-rule="evenodd" d="M200 92c-72 0-104 52-104 122 0 70 30 122 104 128 74-6 104-58 104-128 0-70-32-122-104-122Zm0 46c42 0 62 32 62 78 0 50-28 88-62 88s-62-38-62-88c0-46 20-78 62-78Z" fill="${h.base}"/>
    <path d="M140 322h120v46H140Z" fill="${h.base}"/>
    <path d="M112 300c22 44 60 62 104 60 40-2 66-22 76-58 10 38 8 74-20 94-42 28-112 24-146-10-20-22-22-54-14-86Z" fill="${h.light}"/>
    <path d="M130 322c34 40 98 46 148 8" fill="none" stroke="${h.base}" stroke-width="4" stroke-linecap="round"/>
    <path d="M118 190c6-42 34-74 82-76" fill="none" stroke="${h.light}" stroke-width="5" stroke-linecap="round"/>`,
};

const CAP = 'M134 214c-8-64 14-104 66-104s74 40 66 104c-6-10-8-24-10-36';

const HAIRSTYLES = {
  hijab: HIJAB,
  short: {
    front: (h) =>
      `<path d="${CAP}-18-18-38-22-58-22s-40 6-54 24c-2 12-4 24-10 34Z" fill="${h.base}"/>`,
  },
  side: {
    front: (h) => `
      <path d="${CAP}-30-2-62-14-82-34-6 16-16 26-30 34-2 12-4 26-10 36Z" fill="${h.base}"/>
      <path d="M176 142c18 18 46 30 76 34" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
  },
  curly: {
    front: (h) => `
      <g fill="${h.base}">
        <path d="M134 206c-4-50 18-80 66-80s70 30 66 80c-6-10-8-20-12-30-30-10-78-10-108 0-4 10-6 20-12 30Z"/>
        <circle cx="146" cy="150" r="21"/><circle cx="168" cy="126" r="22"/><circle cx="200" cy="116" r="24"/>
        <circle cx="232" cy="126" r="22"/><circle cx="254" cy="150" r="21"/>
      </g>
      <path d="M168 122c6-8 14-10 22-8M212 112c8-2 16 2 20 8" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
  },
  bald: {
    front: (h) =>
      `<path d="M133 222c-5-26-2-46 8-62 1 22 0 42-3 62ZM267 222c5-26 2-46-8-62-1 22 0 42 3 62Z" fill="${h.base}"/>`,
  },
  long: {
    back: (h) =>
      `<path d="M200 102c-64 0-84 46-84 104 0 60-2 110-18 156 60 20 144 20 204 0-16-46-18-96-18-156 0-58-20-104-84-104Z" fill="${h.base}"/>`,
    front: (h) => `
      <path d="M132 232c-10-74 14-122 68-122s78 48 68 122c-8-34-30-62-66-88-18 34-48 52-70 88Z" fill="${h.base}"/>
      <path d="M202 144c-14 26-36 42-54 62" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
  },
  bob: {
    back: (h) =>
      `<path d="M200 102c-66 0-88 46-88 106 0 42-2 72 10 98 48 12 108 12 156 0 12-26 10-56 10-98 0-60-22-106-88-106Z" fill="${h.base}"/>`,
    front: (h) => `
      <path d="M130 236c-8-78 16-126 70-126s78 48 70 126c-6-28-12-46-20-60-32 4-72-2-92-22-8 28-22 48-28 82Z" fill="${h.base}"/>
      <path d="M160 150c24 18 56 24 86 22" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
  },
  bun: {
    back: (h) =>
      `<circle cx="200" cy="88" r="34" fill="${h.base}"/><path d="M178 80c8-12 26-16 40-6" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
    front: (h) => `
      <path d="M134 218c-10-68 14-108 66-108s76 40 66 108c-6-32-26-58-66-70-40 12-60 38-66 70Z" fill="${h.base}"/>
      <path d="M200 112v34" stroke="${h.light}" stroke-width="3" stroke-linecap="round"/>`,
  },
  ponytail: {
    back: (h) =>
      `<path d="M236 122c56-6 76 52 66 112-6 38 2 68 12 94-40 0-60-30-60-78 0-50-18-88-18-128Z" fill="${h.base}"/>`,
    front: (h) => `
      <path d="M134 218c-10-68 14-108 66-108s76 40 66 108c-8-36-28-60-74-74-28 14-52 40-58 74Z" fill="${h.base}"/>
      <path d="M192 144c24-10 44-8 62 8" fill="none" stroke="${h.light}" stroke-width="4" stroke-linecap="round"/>`,
  },
};

const BEARDS = {
  trim: (h) =>
    `<path d="M137 222c2 52 28 88 63 88s61-36 63-88c-8 22-18 34-30 38-20-8-46-8-66 0-12-4-22-16-30-38Z" fill="${h.base}" opacity=".88"/>`,
  full: (h) =>
    `<path d="M136 214c-2 66 26 112 64 112s66-46 64-112c-8 26-18 38-30 42-20-10-48-10-68 0-12-4-22-16-30-42Z" fill="${h.base}"/>`,
  moustache: (h) =>
    `<path d="M172 264c8-12 20-12 28-6 8-6 20-6 28 6-10 4-20 4-28 0-8 4-18 4-28 0Z" fill="${h.base}"/>`,
};

const GLASSES = `
  <g fill="none" stroke="${INK}" stroke-width="3.5">
    <rect x="150" y="204" width="42" height="32" rx="13"/>
    <rect x="208" y="204" width="42" height="32" rx="13"/>
    <path d="M192 216c5-4 11-4 16 0M150 214l-14-4M250 214l14-4"/>
  </g>`;

/** Returns the SVG markup for one doctor. */
export function drawPortrait({ name, portrait }) {
  const skin = SKIN[portrait.skin];
  const hair = HAIR[portrait.hairTone];
  const backdrop = BACKDROP[portrait.backdrop];
  const style = HAIRSTYLES[portrait.hair];
  const covered = portrait.hair === 'hijab';
  const browColour = covered ? HAIR.black.base : hair.base;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000" role="img" aria-label="Illustrated portrait of Dr. ${name}">
  <rect width="400" height="500" fill="${backdrop.wall}"/>
  <path d="M48 500V232a152 152 0 0 1 304 0v268Z" fill="${backdrop.arch}"/>
  ${style.back?.(hair) ?? ''}
  <path d="M166 276h68v82c0 22-68 22-68 0Z" fill="${skin.shade}"/>
  <path d="M34 500c2-82 38-126 130-148 22 20 50 20 72 0 92 22 128 66 130 148Z" fill="#FBF8F3"/>
  <path d="M160 350c12 52 28 96 40 130 12-34 28-78 40-130-24 18-56 18-80 0Z" fill="#16726D"/>
  <path d="M166 348c10 24 22 38 34 44 12-6 24-20 34-44-20 14-48 14-68 0Z" fill="${skin.base}"/>
  <path d="M164 350c-18 6-30 12-40 18l22 46-16 14 70 72c-6-56-22-104-36-150ZM236 350c18 6 30 12 40 18l-22 46 16 14-70 72c6-56 22-104 36-150Z" fill="#FFFFFF" stroke="#E6DAC6" stroke-width="2" stroke-linejoin="round"/>
  <path d="M92 500c0-28 2-48 8-66M308 500c0-28-2-48-8-66" fill="none" stroke="#E6DAC6" stroke-width="3" stroke-linecap="round"/>
  ${covered ? '' : `<path d="M136 206c-16-8-22 8-18 24 4 14 12 20 22 16ZM264 206c16-8 22 8 18 24-4 14-12 20-22 16Z" fill="${skin.shade}"/>`}
  <path d="M200 122c-46 0-66 36-66 86 0 60 30 104 66 104s66-44 66-104c0-50-20-86-66-86Z" fill="${skin.base}"/>
  <ellipse cx="158" cy="248" rx="12" ry="8" fill="${skin.blush}" opacity=".35"/>
  <ellipse cx="242" cy="248" rx="12" ry="8" fill="${skin.blush}" opacity=".35"/>
  ${portrait.beard ? BEARDS[portrait.beard](hair) : ''}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M157 198c8-6 18-6 27-2M216 196c9-4 19-4 27 2" stroke="${browColour}" stroke-width="5"/>
    <path d="M201 220c-1 12-6 20-4 26 2 3 6 3 10 2" stroke="${skin.shade}" stroke-width="4"/>
    <path d="M182 270c10 11 26 11 36 0" stroke="${portrait.beard === 'trim' || portrait.beard === 'full' ? skin.base : '#8E4A3B'}" stroke-width="4.5"/>
  </g>
  <g fill="${INK}"><circle cx="171" cy="219" r="5"/><circle cx="229" cy="219" r="5"/></g>
  ${style.front(hair)}
  ${portrait.glasses ? GLASSES : ''}
  <g fill="none" stroke-linecap="round">
    <path d="M140 366c-10 38 0 68 24 82M260 366c10 34 6 56-4 72" stroke="#072B2A" stroke-width="6"/>
    <circle cx="254" cy="450" r="12" fill="#E6DAC6" stroke="#072B2A" stroke-width="5"/>
    <path d="M164 448c-10 6-14 16-12 28M164 448c10 6 14 16 12 28" stroke="#072B2A" stroke-width="5"/>
  </g>
</svg>
`;
}
