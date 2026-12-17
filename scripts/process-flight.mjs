// Turns the drone clips in assets-raw/hero/video into the frames the desktop hero draws while
// scrolling, packed into one file: frontend/public/hero/flight.bin (layout: see `pack` below).
// Needs ffmpeg on the PATH, or its location in FFMPEG_PATH. The result is committed, so this only
// has to run when a clip changes.
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SOURCE = fileURLToPath(new URL('../assets-raw/hero/video/', import.meta.url));
const TARGET = fileURLToPath(new URL('../frontend/public/hero/flight.bin', import.meta.url));
const CLIPS = ['clip-1.mp4', 'clip-2.mp4'];
const FRAMES_PER_CLIP = 96;
const OVERSAMPLE = 4; // in-between frames made by motion interpolation, so fast parts stay fluid
const EASE = 0.55; // how much the camera slows where two clips meet: 0 = not at all, 1 = to a stop
const QUALITY = 60;

function ffmpeg(...args) {
  const { status, error } = spawnSync(
    process.env.FFMPEG_PATH ?? 'ffmpeg',
    ['-v', 'error', '-y', ...args],
    { stdio: 'inherit' },
  );
  if (error) throw new Error(`Could not run ffmpeg: ${error.message}`);
  if (status !== 0) process.exit(status);
}

const list = async (folder) =>
  (await readdir(folder)).sort().map((name) => path.join(folder, name));

const GRID = { width: 320, height: 180, block: 20, reach: 12 };

const thumbnail = (file) =>
  sharp(file).resize(GRID.width, GRID.height).greyscale().blur(0.8).raw().toBuffer();

/** Average distance the picture moves between two thumbnails, by block matching. */
function motionBetween(a, b) {
  const { width, height, block, reach } = GRID;
  let total = 0;
  let blocks = 0;
  for (let y = reach; y + block + reach <= height; y += block) {
    for (let x = reach; x + block + reach <= width; x += block) {
      let best = { cost: Infinity, distance: 0 };
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const distance = Math.hypot(dx, dy);
          let cost = distance * 4; // prefer small moves when the match is ambiguous
          for (let j = 0; j < block && cost < best.cost; j += 2) {
            for (let i = 0; i < block; i += 2) {
              cost += Math.abs(a[(y + j) * width + x + i] - b[(y + j + dy) * width + x + i + dx]);
            }
          }
          if (cost < best.cost) best = { cost, distance };
        }
      }
      total += best.distance;
      blocks += 1;
    }
  }
  return total / blocks;
}

/** Picks frames so the camera covers equal distance per frame, however unevenly the clip moves. */
async function evenlyPaced(originals, interpolated) {
  const thumbs = await Promise.all(originals.map(thumbnail));
  const speeds = thumbs.slice(1).map((thumb, i) => motionBetween(thumbs[i], thumb));
  const smooth = speeds.map((_, i) => {
    const near = speeds.slice(Math.max(0, i - 2), i + 3);
    return near.reduce((sum, speed) => sum + speed, 0) / near.length + 0.02;
  });
  const travelled = [0];
  smooth.forEach((speed) => travelled.push(travelled.at(-1) + speed));
  console.log('speed', smooth.map((s) => s.toFixed(1)).join(' '));

  return Array.from({ length: FRAMES_PER_CLIP }, (_, i) => {
    const t = i / (FRAMES_PER_CLIP - 1);
    const eased = t + (t * t * (3 - 2 * t) - t) * EASE;
    const distance = eased * travelled.at(-1);
    const after = Math.max(
      1,
      travelled.findIndex((d) => d >= distance - 1e-9),
    );
    const part = (distance - travelled[after - 1]) / (travelled[after] - travelled[after - 1]);
    const index = Math.round((after - 1 + part) * OVERSAMPLE);
    return interpolated[Math.min(index, interpolated.length - 1)];
  });
}

/** Every 8th frame first, then the gaps, so the hero can start before the download finishes. */
function coarseToFine(count) {
  const order = new Set([0, count - 1]);
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < count; i += step) order.add(i);
  return [...order];
}

/** Layout: header length (uint32, little endian), JSON header, then the WebP files in `order`. */
function pack(frames) {
  const order = coarseToFine(frames.length);
  const sizes = order.map((index) => frames[index].length);
  const header = Buffer.from(JSON.stringify({ count: frames.length, order, sizes }));
  const length = Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  return Buffer.concat([length, header, ...order.map((index) => frames[index])]);
}

const workspace = await mkdtemp(path.join(os.tmpdir(), 'flight-'));
try {
  const files = [];
  for (const [i, clip] of CLIPS.entries()) {
    const folders = ['original', 'interpolated'].map((kind) =>
      path.join(workspace, `${kind}-${i}`),
    );
    for (const folder of folders) spawnSync('mkdir', ['-p', folder]);
    const input = path.join(SOURCE, clip);
    ffmpeg('-i', input, '-vsync', '0', path.join(folders[0], '%04d.png'));
    ffmpeg(
      ...['-i', input, '-vf'],
      `minterpolate=fps=${24 * OVERSAMPLE}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`,
      ...['-vsync', '0', path.join(folders[1], '%04d.png')],
    );
    const picked = await evenlyPaced(await list(folders[0]), await list(folders[1]));
    files.push(...(i ? picked.slice(1) : picked)); // clips share the frame where they meet
  }
  const frames = [];
  for (const file of files) {
    const image = sharp(file).resize(1280, 720).sharpen({ sigma: 0.8, m1: 0.6, m2: 1.2 });
    frames.push(await image.webp({ quality: QUALITY, effort: 6 }).toBuffer());
  }
  const output = pack(frames);
  await writeFile(TARGET, output);
  console.log(`${frames.length} frames, ${(output.length / 1024 / 1024).toFixed(1)} MB`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
