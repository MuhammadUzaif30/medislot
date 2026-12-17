import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { cloudinaryEnabled, env } from '../utils/env.js';

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const LOCAL_UPLOAD = /^\/uploads\/([\w-]+\.(?:jpg|png|webp))$/;

/** Identifies the real format from the file's first bytes; the client's MIME type can lie. */
export function detectImageType(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png';
  }
  if (
    buffer.subarray(0, 4).toString('latin1') === 'RIFF' &&
    buffer.subarray(8, 12).toString('latin1') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'medislot', resource_type: 'image' }, (error, result) =>
        error ? reject(error) : resolve(result.secure_url),
      )
      .end(buffer);
  });
}

/** Stores a validated upload and returns its URL: absolute on Cloudinary, `/uploads/…` locally. */
export async function saveImage(file) {
  if (cloudinaryEnabled) return uploadToCloudinary(file.buffer);
  const filename = `${randomUUID()}.${detectImageType(file.buffer)}`;
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(env.UPLOAD_DIR, filename), file.buffer);
  return `/uploads/${filename}`;
}

/** Removes a local upload that was replaced. Seeded, default and Cloudinary images are kept. */
export async function removeImage(url) {
  const match = LOCAL_UPLOAD.exec(url ?? '');
  if (!match) return;
  await unlink(path.join(env.UPLOAD_DIR, match[1])).catch((error) => {
    if (error.code !== 'ENOENT') console.warn(`Could not delete old image ${url}:`, error.message);
  });
}
