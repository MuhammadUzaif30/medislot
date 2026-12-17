// Plays the drone flight like a flipbook. Seeking in a <video> takes 40 ms or more per step, far too
// slow to follow a scroll, so the flight ships as separate pictures. They are decoded off the main
// thread a little ahead of time, and drawing one takes a fraction of a millisecond.

const KEY_EVERY = 8; // these stay decoded, so a big jump always has something close to show
const AHEAD = 16;
const BEHIND = 8;
const PARALLEL = 4;
const SETTLE_MS = 120;

/** Reads the pack made by scripts/process-flight.mjs, handing over each frame as it arrives. */
async function readPack(url, signal, onHeader, onFrame) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const reader = response.body.getReader();
  let chunks = [];
  let held = 0;

  /** The next `size` bytes, waiting for them to download. */
  const take = async (size) => {
    while (held < size) {
      const { done, value } = await reader.read();
      if (done) throw new Error('the file ended early');
      chunks.push(value);
      held += value.length;
    }
    const parts = [];
    let missing = size;
    while (missing > 0) {
      const [first] = chunks;
      parts.push(first.subarray(0, missing));
      if (first.length > missing) chunks[0] = first.subarray(missing);
      else chunks = chunks.slice(1);
      missing -= Math.min(first.length, missing);
    }
    held -= size;
    return new Blob(parts, { type: 'image/webp' });
  };

  const length = new DataView(await (await take(4)).arrayBuffer()).getUint32(0, true);
  const header = JSON.parse(await (await take(length)).text());
  onHeader(header);
  for (const [i, index] of header.order.entries()) onFrame(index, await take(header.sizes[i]));
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ url: string, onReady: () => void }} options `onReady` runs once the flight can be scrubbed
 */
export function createFlipbook(canvas, { url, onReady }) {
  const context = canvas.getContext('2d', { alpha: false });
  const controller = new AbortController();
  const { signal } = controller;
  const blobs = new Map();
  const bitmaps = new Map();
  const decoding = new Set();
  let count = 0;
  let progress = 0;
  let target = 0;
  let direction = 1;
  let drawn = -1;
  let settling;

  const isKey = (index) => index % KEY_EVERY === 0 || index === count - 1;
  const isNear = (index) => {
    const offset = (index - target) * direction;
    return offset >= -BEHIND && offset <= AHEAD;
  };

  const paint = (index, opacity) => {
    context.globalAlpha = opacity;
    context.drawImage(bitmaps.get(index), 0, 0, canvas.width, canvas.height);
  };

  /**
   * Between two frames both are drawn, blended by distance, so even slow scrolling changes the
   * picture on every refresh. Once scrolling stops, `settled` leaves the single sharpest frame.
   */
  function draw(settled = false) {
    const exact = progress * (count - 1);
    const before = Math.floor(exact);
    const part = exact - before;
    if (!settled && part > 0 && bitmaps.has(before) && bitmaps.has(before + 1)) {
      paint(before, 1);
      paint(before + 1, part);
      drawn = -1;
      return;
    }
    let best = -1;
    for (const index of bitmaps.keys()) {
      if (best < 0 || Math.abs(index - target) < Math.abs(best - target)) best = index;
    }
    if (best < 0 || best === drawn) return;
    paint(best, 1);
    drawn = best;
  }

  /** What to decode next: the frame on screen, then those coming up, then the key frames. */
  function nextToDecode() {
    const waiting = (index) => blobs.has(index) && !bitmaps.has(index) && !decoding.has(index);
    if (waiting(target)) return target;
    for (let i = 1; i <= AHEAD; i++) {
      if (waiting(target + i * direction)) return target + i * direction;
      if (i <= BEHIND && waiting(target - i * direction)) return target - i * direction;
    }
    for (let i = 0; i < count; i++) if (isKey(i) && waiting(i)) return i;
    return -1;
  }

  async function decode(index) {
    decoding.add(index);
    try {
      const bitmap = await createImageBitmap(blobs.get(index));
      if (signal.aborted || !(isNear(index) || isKey(index))) bitmap.close();
      else bitmaps.set(index, bitmap);
    } catch {
      blobs.delete(index); // unreadable: its neighbours stand in for it
    } finally {
      decoding.delete(index);
    }
    if (signal.aborted) return;
    draw();
    work();
  }

  function work() {
    while (decoding.size < PARALLEL) {
      const index = nextToDecode();
      if (index < 0) return;
      decode(index);
    }
  }

  function show(value) {
    progress = value;
    if (!count) return;
    const next = Math.round(progress * (count - 1));
    if (next !== target) {
      direction = next > target ? 1 : -1;
      target = next;
      for (const [index, bitmap] of bitmaps) {
        if (isNear(index) || isKey(index)) continue;
        bitmap.close();
        bitmaps.delete(index);
      }
      work();
    }
    draw();
    clearTimeout(settling);
    settling = setTimeout(() => draw(true), SETTLE_MS);
  }

  let keysMissing = Infinity;
  readPack(
    url,
    signal,
    (header) => {
      count = header.count;
      keysMissing = header.order.filter(isKey).length;
      target = Math.round(progress * (count - 1));
    },
    (index, blob) => {
      blobs.set(index, blob);
      work();
      if (isKey(index)) {
        keysMissing -= 1;
        if (keysMissing === 0) onReady();
      }
    },
  ).catch((error) => {
    if (!signal.aborted) console.warn('The hero flight could not load:', error.message);
  });

  return {
    show,
    destroy() {
      controller.abort();
      clearTimeout(settling);
      bitmaps.forEach((bitmap) => bitmap.close());
      bitmaps.clear();
      blobs.clear();
    },
  };
}
