// Crops the photos in assets-raw/collage for the landing hero. The originals are never modified.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SOURCE = fileURLToPath(new URL('../assets-raw/collage/', import.meta.url));
const TARGET = fileURLToPath(new URL('../frontend/public/collage/', import.meta.url));

const FLOATING = { width: 640, height: 800 };
const INLINE = { width: 720, height: 450 };

// `position` keeps the subject in frame
const PHOTOS = {
  nurse: { ...FLOATING, position: 'top' },
  surgeon: { ...FLOATING, position: 'top' },
  stethoscope: { ...FLOATING, position: 'centre' },
  family: { ...FLOATING, position: 'centre' },
  xray: { ...FLOATING, position: 'left' },
  care: { ...FLOATING, position: 'right' },
  doctor: { ...FLOATING, position: 'centre' },
  samples: { ...FLOATING, position: 'left' },
  general: { ...INLINE, position: 'centre' },
  consultation: { ...INLINE, position: 'top' },
  hands: { ...INLINE, position: 'centre' },
  brain: { ...INLINE, position: 'centre' },
  capsules: { ...INLINE, position: 'centre' },
  'family-wide': { ...INLINE, position: 'top', file: 'family' },
};

await mkdir(TARGET, { recursive: true });
for (const [name, { width, height, position, file = name }] of Object.entries(PHOTOS)) {
  const { size } = await sharp(`${SOURCE}${file}.jpg`)
    .resize(width, height, { position })
    .webp({ quality: 78, effort: 6 })
    .toFile(`${TARGET}${name}.webp`);
  console.log(`${name}.webp ${Math.round(size / 1024)} KB`);
}
