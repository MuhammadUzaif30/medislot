// Turns the hospital photos the app still uses (login and register pages) into responsive AVIF and
// WebP files. The originals in assets-raw/hero are only ever read.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SOURCE = fileURLToPath(new URL('../assets-raw/hero/', import.meta.url));
const TARGET = fileURLToPath(new URL('../frontend/public/hero/', import.meta.url));
const PHOTOS = ['angle-4'];
const WIDTHS = [960, 1600, 2560];
const FORMATS = {
  avif: (image) => image.avif({ quality: 50, effort: 4 }),
  webp: (image) => image.webp({ quality: 72 }),
};

async function save(image, name) {
  const { size } = await image.toFile(path.join(TARGET, name));
  console.log(`${name.padEnd(20)} ${Math.round(size / 1024)} KB`);
}

await mkdir(TARGET, { recursive: true });
for (const name of PHOTOS) {
  const original = path.join(SOURCE, `${name}.jpg`);
  for (const width of WIDTHS) {
    for (const [extension, encode] of Object.entries(FORMATS)) {
      const resized = sharp(original).resize({ width, withoutEnlargement: true });
      await save(encode(resized), `${name}-${width}.${extension}`);
    }
  }
}
