// Joins the drone clips in assets-raw/hero/video into the one continuous shot the hero scrubs.
// Needs ffmpeg with libx264 and libvpx-vp9 on the PATH, or its location in FFMPEG_PATH.
// The results are committed, so this only has to run when a clip changes.
import { spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('../assets-raw/hero/video/', import.meta.url));
const TARGET = fileURLToPath(new URL('../frontend/public/hero/', import.meta.url));
const CLIPS = ['clip-1.mp4', 'clip-2.mp4'];
const FPS = 48; // doubled from 24 by motion interpolation, so slow scrolling still looks fluid

// Each clip starts on the frame the previous one ended on, so drop that duplicate
const trims = CLIPS.map(
  (_, i) => `[${i}:v]trim=start_frame=${i ? 1 : 0},setpts=PTS-STARTPTS[v${i}]`,
).join(';');
const labels = CLIPS.map((_, i) => `[v${i}]`).join('');
const filter =
  `${trims};${labels}concat=n=${CLIPS.length}:v=1[joined];` +
  `[joined]minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,` +
  'unsharp=5:5:0.5:5:5:0,format=yuv420p[sharp]';

// Very short keyframe intervals: the browser jumps to any frame, in either direction, on every tick.
// Browsers use the MP4; the smaller WebM is for the few builds without H.264.
const OUTPUTS = {
  'flight.mp4': {
    width: 1600,
    codec: '-c:v libx264 -preset slow -crf 29 -g 6 -bf 0 -movflags +faststart',
  },
  'flight.webm': {
    width: 1280,
    codec: '-c:v libvpx-vp9 -crf 45 -b:v 0 -g 8 -row-mt 1 -threads 6 -cpu-used 2',
  },
};

for (const [name, { width, codec }] of Object.entries(OUTPUTS)) {
  const output = path.join(TARGET, name);
  const inputs = CLIPS.flatMap((clip) => ['-i', path.join(SOURCE, clip)]);
  const graph = `${filter};[sharp]scale=${width}:-2:flags=lanczos[out]`;
  const { status, error } = spawnSync(
    process.env.FFMPEG_PATH ?? 'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      ...inputs,
      '-filter_complex',
      graph,
      '-map',
      '[out]',
      '-an',
      ...codec.split(' '),
      output,
    ],
    { stdio: 'inherit' },
  );
  if (error) throw new Error(`Could not run ffmpeg: ${error.message}`);
  if (status !== 0) process.exit(status);
  console.log(`${name} ${(statSync(output).size / 1024 / 1024).toFixed(1)} MB`);
}
