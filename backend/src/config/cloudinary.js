import { v2 as cloudinary } from 'cloudinary';
import ApiError from '../utils/ApiError.js';

export function getCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new ApiError(503, 'MEDIA_SERVICE_UNAVAILABLE', 'Cloudinary is not configured.');
  }
  if (CLOUDINARY_API_SECRET === CLOUDINARY_API_KEY) {
    throw new ApiError(503, 'MEDIA_SERVICE_UNAVAILABLE', 'Cloudinary API secret is not configured correctly.');
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}
