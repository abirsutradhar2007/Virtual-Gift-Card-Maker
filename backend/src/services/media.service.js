import { getCloudinary } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';

export async function uploadMedia(file, { folder, resourceType }) {
  const cloudinary = getCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        secure: true,
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          if (error) {
            console.error('Cloudinary upload failed.');
          }
          reject(new ApiError(502, 'MEDIA_UPLOAD_FAILED', 'A media upload failed.'));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(file.buffer);
  });
}

export async function deleteCloudinaryAssets(assets) {
  if (assets.length === 0) {
    return;
  }

  const cloudinary = getCloudinary();
  const results = await Promise.allSettled(
    assets.map(async ({ publicId, resourceType }) => {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
      });

      if (!['ok', 'not found'].includes(result.result)) {
        throw new Error(`Cloudinary did not delete asset ${publicId}.`);
      }
    }),
  );
  const failures = results.filter((result) => result.status === 'rejected');

  if (failures.length > 0) {
    console.error(`Cloudinary asset deletion failed for ${failures.length} asset(s).`);
    throw new ApiError(502, 'MEDIA_DELETE_FAILED', 'One or more media assets could not be deleted.');
  }
}
