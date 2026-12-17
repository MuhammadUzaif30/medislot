import multer from 'multer';
import { detectImageType } from '../services/images.js';
import { AppError } from '../utils/AppError.js';
import { MAX_IMAGE_BYTES } from '../utils/constants.js';
import { rejectOperators } from './sanitize.js';

const TYPE_MESSAGE = 'Image must be a JPG, PNG or WebP file.';
const SIZE_MESSAGE = 'Image must be 2 MB or smaller.';

const parseForm = multer({
  storage: multer.memoryStorage(),
  // One spare byte lets a file of exactly 2 MB through; the size is checked again below
  limits: { fileSize: MAX_IMAGE_BYTES + 1, files: 1, fields: 30, fieldSize: 20_000 },
}).single('image');

const imageError = (message) => new AppError(400, message, { image: message });

function checkImage(req, _res, next) {
  if (req.file) {
    if (req.file.size > MAX_IMAGE_BYTES) throw imageError(SIZE_MESSAGE);
    if (!detectImageType(req.file.buffer)) throw imageError(TYPE_MESSAGE);
  }
  next();
}

function parseImageForm(req, res, next) {
  parseForm(req, res, (error) => {
    if (!(error instanceof multer.MulterError)) return next(error);
    if (error.code === 'LIMIT_FILE_SIZE') return next(imageError(SIZE_MESSAGE));
    if (error.code === 'LIMIT_UNEXPECTED_FILE' || error.code === 'LIMIT_FILE_COUNT') {
      return next(imageError('Upload a single image in the “image” field.'));
    }
    return next(new AppError(400, 'The form couldn’t be read. Check it and try again.'));
  });
}

/** Reads a multipart form with an optional `image`. JSON requests pass straight through. */
export const uploadImage = [parseImageForm, rejectOperators, checkImage];
