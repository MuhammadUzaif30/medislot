// Turns assets-raw/hero/*.jpg into responsive AVIF and WebP files for the landing page, plus one
// small pre-blurred copy of each for the crossfades. The originals are only ever read.
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SOURCE = fileURLToPath(new URL('../assets-raw/hero/', import.meta.url));
const TARGET = fileURLToPath(new URL('../frontend/public/hero/', import.meta.url));
const WIDTHS = [960, 1600, 2560];
const FORMATS = {
  avif: (image) => image.avif({ quality: 50, effort: 4 }),
  webp: (image) => image.webp({ quality: 72 }),
};
// Equivalent to a 4px blur at full size; the browser's upscaling keeps it smooth
const BLUR = { width: 480, sigma: 1.3 };

async function save(image, name) {
  const { size } = await image.toFile(path.join(TARGET, name));
  console.log(`${name.padEnd(20)} ${Math.round(size / 1024)} KB`);
}

await mkdir(TARGET, { recursive: true });
const sources = (await readdir(SOURCE)).filter((file) => /\.jpe?g$/i.test(file)).sort();
if (sources.length === 0) throw new Error(`No JPG files found in ${SOURCE}`);

for (const file of sources) {
  const { name } = path.parse(file);
  const original = path.join(SOURCE, file);
  await save(
    sharp(original).resize({ width: BLUR.width }).blur(BLUR.sigma).webp({ quality: 70 }),
    `${name}-blur.webp`,
  );
  for (const width of WIDTHS) {
    for (const [extension, encode] of Object.entries(FORMATS)) {
      const resized = sharp(original).resize({ width, withoutEnlargement: true });
      await save(encode(resized), `${name}-${width}.${extension}`);
    }
  }
}
