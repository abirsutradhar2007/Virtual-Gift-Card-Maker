import multer from 'multer';
import { extname } from 'node:path';
import ApiError from '../utils/ApiError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 12,
    fields: 20,
    fieldSize: 20 * 1024,
    parts: 30,
  },
});

export const uploadGiftMedia = upload.fields([
  { name: 'heroImage', maxCount: 1 },
  { name: 'photos', maxCount: 10 },
  { name: 'audio', maxCount: 1 },
]);

export function validateGiftMedia({ requireHeroImage = false } = {}) {
  return (req, res, next) => {
    const files = req.files ?? {};
    const heroImage = files.heroImage?.[0];
    const photos = files.photos ?? [];
    const audio = files.audio?.[0];

    if (requireHeroImage && !heroImage) {
      return next(new ApiError(400, 'HERO_IMAGE_REQUIRED', 'A hero image is required.'));
    }

    if (photos.length > 10) {
      return next(new ApiError(400, 'PHOTO_LIMIT_EXCEEDED', 'A gift can have at most 10 photos.'));
    }

    if (requireHeroImage && photos.length < 1) {
      return next(new ApiError(400, 'PHOTOS_REQUIRED', 'A gift must include at least one photograph.'));
    }

    if (requireHeroImage) {
      let captions = [];
      try {
        captions = typeof req.body.photoCaptions === 'string'
          ? JSON.parse(req.body.photoCaptions)
          : req.body.photoCaptions ?? [];
      } catch {
        return next(new ApiError(400, 'VALIDATION_ERROR', 'Photo captions must be valid.'));
      }

      if (
        !Array.isArray(captions)
        || captions.length !== photos.length
        || captions.some((caption) => typeof caption !== 'string' || !caption.trim() || caption.length > 300)
      ) {
        return next(new ApiError(400, 'PHOTO_CAPTIONS_REQUIRED', 'Every photo must have a caption of 300 characters or fewer.'));
      }
    }

    const imageFiles = [heroImage, ...photos].filter(Boolean);
    for (const file of imageFiles) {
      if (!isValidImage(file)) {
        return next(new ApiError(400, 'INVALID_IMAGE', 'Images must be valid JPEG, PNG, or WebP files.'));
      }
    }

    if (audio && !isValidAudio(audio)) {
      return next(new ApiError(400, 'INVALID_AUDIO', 'Audio must be a valid MP3 file.'));
    }

    return next();
  };
}

function isValidImage(file) {
  const buffer = file.buffer;
  const extension = extname(file.originalname).toLowerCase();

  if (file.mimetype === 'image/jpeg') {
    return ['.jpg', '.jpeg'].includes(extension)
      && buffer.length >= 3
      && buffer[0] === 0xff
      && buffer[1] === 0xd8
      && buffer[2] === 0xff;
  }

  if (file.mimetype === 'image/png') {
    return extension === '.png'
      && buffer.length >= 8
      && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }

  if (file.mimetype === 'image/webp') {
    return extension === '.webp'
      && buffer.length >= 12
      && buffer.toString('ascii', 0, 4) === 'RIFF'
      && buffer.toString('ascii', 8, 12) === 'WEBP';
  }

  return false;
}

function isValidAudio(file) {
  const buffer = file.buffer;

  return file.mimetype === 'audio/mpeg'
    && extname(file.originalname).toLowerCase() === '.mp3'
    && buffer.length >= 3
    && (
      buffer.toString('ascii', 0, 3) === 'ID3'
      || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
    );
}
