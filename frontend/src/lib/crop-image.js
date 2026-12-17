const OUTPUT_SIZE = 512;

/** Opens an image file. Rejects when the browser can't decode it. */
export async function loadImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { url, width: image.naturalWidth, height: image.naturalHeight, element: image };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/** Size of the photo when it just covers a square frame of `frame` pixels, times `zoom`. */
export function coverSize({ width, height }, frame, zoom) {
  const scale = (frame / Math.min(width, height)) * zoom;
  return { width: width * scale, height: height * scale };
}

/** Keeps the photo covering the frame. `offset` is the photo's centre relative to the frame's. */
export function clampOffset(photo, frame, zoom, { x, y }) {
  const size = coverSize(photo, frame, zoom);
  const limit = (value, length) => {
    const room = (length - frame) / 2;
    return Math.min(room, Math.max(-room, value));
  };
  return { x: limit(x, size.width), y: limit(y, size.height) };
}

/** Draws the visible square as a JPEG blob. */
export function cropToBlob(photo, frame, zoom, offset) {
  const ratio = OUTPUT_SIZE / frame;
  const size = coverSize(photo, frame, zoom);
  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext('2d');
  // JPEG has no transparency; without this, see-through areas turn black
  context.fillStyle = getComputedStyle(document.body).backgroundColor;
  context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    photo.element,
    ((frame - size.width) / 2 + offset.x) * ratio,
    ((frame - size.height) / 2 + offset.y) * ratio,
    size.width * ratio,
    size.height * ratio,
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The photo could not be cropped.'))),
      'image/jpeg',
      0.9,
    );
  });
}
