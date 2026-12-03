import Gift from '../models/Gift.js';
import ApiError from '../utils/ApiError.js';
import generatePublicId from '../utils/generatePublicId.js';
import { createAccessCode } from './accessCode.service.js';
import { deleteCloudinaryAssets, uploadMedia } from './media.service.js';

export function buildGiftShareUrl(publicId) {
  const frontendBaseUrl = process.env.FRONTEND_BASE_URL?.trim()
    || process.env.CORS_ORIGIN?.split(',')[0]?.trim()
    || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173');

  if (!frontendBaseUrl) {
    throw new ApiError(503, 'FRONTEND_URL_NOT_CONFIGURED', 'FRONTEND_BASE_URL must be configured.');
  }

  try {
    const baseUrl = new URL(frontendBaseUrl);
    if (!['http:', 'https:'].includes(baseUrl.protocol)) {
      throw new Error('Unsupported frontend URL protocol.');
    }
    return new URL(`/card/${encodeURIComponent(publicId)}`, baseUrl).toString();
  } catch {
    throw new ApiError(503, 'INVALID_FRONTEND_URL', 'FRONTEND_BASE_URL must be a valid HTTP or HTTPS URL.');
  }
}

export async function createGift(maker, body, files) {
  const folder = `everly/gifts/${maker._id}`;
  const uploadedAssets = [];
  let publicId = generatePublicId();
  buildGiftShareUrl(publicId);

  try {
    const heroImage = await uploadMedia(files.heroImage[0], {
      folder,
      resourceType: 'image',
    });
    uploadedAssets.push({ publicId: heroImage.publicId, resourceType: 'image' });

    const photos = [];
    for (const [index, file] of (files.photos ?? []).entries()) {
      const photo = await uploadMedia(file, { folder, resourceType: 'image' });
      photos.push({ ...photo, caption: body.photoCaptions[index] ?? '' });
      uploadedAssets.push({ publicId: photo.publicId, resourceType: 'image' });
    }

    let audio;
    if (files.audio?.[0]) {
      const file = files.audio[0];
      const uploadedAudio = await uploadMedia(file, { folder, resourceType: 'video' });
      audio = { ...uploadedAudio, originalName: file.originalname };
      uploadedAssets.push({ publicId: uploadedAudio.publicId, resourceType: 'video' });
    }

    const { code, hash } = await createAccessCode();
    let gift;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (attempt > 0) {
        publicId = generatePublicId();
      }
      try {
        gift = await Gift.create({
          publicId,
          makerId: maker._id,
          title: body.title,
          recipientName: body.recipientName,
          wishStatement: body.wishStatement,
          heroImage,
          photos,
          letter: body.letter,
          audio,
          surprise: {
            enabled: body.surpriseEnabled,
            question: body.surpriseEnabled ? body.surpriseQuestion : '',
            noButtonEnabled: body.surpriseEnabled ? body.noButtonEnabled : false,
          },
          accessCodeHash: hash,
        });
        break;
      } catch (error) {
        if (error.code !== 11000 || !error.keyPattern?.publicId || attempt === 2) {
          throw error;
        }
      }
    }

    return {
      gift,
      accessCode: code,
      shareUrl: buildGiftShareUrl(publicId),
    };
  } catch (error) {
    await cleanupAfterFailure(uploadedAssets);
    throw error;
  }
}

export async function updateGift(gift, body, files) {
  const photosToAdd = files.photos ?? [];
  if (gift.photos.length + photosToAdd.length > 10) {
    throw new ApiError(400, 'PHOTO_LIMIT_EXCEEDED', 'A gift can have at most 10 photos.');
  }
  if (photosToAdd.length > 0 && !Array.isArray(body.photoCaptions)) {
    throw new ApiError(400, 'PHOTO_CAPTIONS_REQUIRED', 'Every photo must have an individual caption.');
  }
  if (Array.isArray(body.photoCaptions)) {
    if (body.photoCaptions.length !== gift.photos.length + photosToAdd.length) {
      throw new ApiError(400, 'PHOTO_CAPTIONS_REQUIRED', 'Every photo must have an individual caption.');
    }
    if (body.photoCaptions.some((caption) => typeof caption !== 'string' || !caption.trim() || caption.length > 300)) {
      throw new ApiError(400, 'PHOTO_CAPTIONS_REQUIRED', 'Every photo must have a caption of 300 characters or fewer.');
    }
  }

  const uploadedAssets = [];
  const assetsToDelete = [];
  const folder = `everly/gifts/${gift.makerId}`;
  const existingPhotoCount = gift.photos.length;

  try {
    if (Array.isArray(body.photoCaptions)) {
      for (let index = 0; index < Math.min(existingPhotoCount, body.photoCaptions.length); index += 1) {
        gift.photos[index].caption = body.photoCaptions[index];
      }
    }

    if (files.heroImage?.[0]) {
      const newHero = await uploadMedia(files.heroImage[0], {
        folder,
        resourceType: 'image',
      });
      uploadedAssets.push({ publicId: newHero.publicId, resourceType: 'image' });
      assetsToDelete.push({ publicId: gift.heroImage.publicId, resourceType: 'image' });
      gift.heroImage = newHero;
    }

    for (const [index, file] of photosToAdd.entries()) {
      const photo = await uploadMedia(file, { folder, resourceType: 'image' });
      uploadedAssets.push({ publicId: photo.publicId, resourceType: 'image' });
      gift.photos.push({
        ...photo,
        caption: body.photoCaptions?.[existingPhotoCount + index] ?? '',
      });
    }

    if (files.audio?.[0]) {
      const file = files.audio[0];
      const newAudio = await uploadMedia(file, { folder, resourceType: 'video' });
      uploadedAssets.push({ publicId: newAudio.publicId, resourceType: 'video' });
      if (gift.audio?.publicId) {
        assetsToDelete.push({ publicId: gift.audio.publicId, resourceType: 'video' });
      }
      gift.audio = { ...newAudio, originalName: file.originalname };
    }

    if (Object.hasOwn(body, 'title')) gift.title = body.title;
    if (Object.hasOwn(body, 'recipientName')) gift.recipientName = body.recipientName;
    if (Object.hasOwn(body, 'wishStatement')) gift.wishStatement = body.wishStatement;
    if (Object.hasOwn(body, 'letter')) gift.letter = body.letter;
    if (Object.hasOwn(body, 'surpriseEnabled')) gift.surprise.enabled = body.surpriseEnabled;
    if (Object.hasOwn(body, 'surpriseEnabled') && !body.surpriseEnabled) {
      gift.surprise.question = '';
      gift.surprise.noButtonEnabled = false;
    } else {
      if (Object.hasOwn(body, 'surpriseQuestion')) gift.surprise.question = body.surpriseQuestion;
      if (Object.hasOwn(body, 'noButtonEnabled')) gift.surprise.noButtonEnabled = body.noButtonEnabled;
    }

    await gift.save();
  } catch (error) {
    await cleanupAfterFailure(uploadedAssets);
    throw error;
  }

  await deleteCloudinaryAssets(assetsToDelete);
  return gift;
}

export async function deleteGift(gift) {
  const assets = [];

  if (gift.heroImage?.publicId) {
    assets.push({ publicId: gift.heroImage.publicId, resourceType: 'image' });
  }
  for (const photo of gift.photos) {
    assets.push({ publicId: photo.publicId, resourceType: 'image' });
  }
  if (gift.audio?.publicId) {
    assets.push({ publicId: gift.audio.publicId, resourceType: 'video' });
  }

  await deleteCloudinaryAssets(assets);
  await Gift.deleteOne({ _id: gift._id, makerId: gift.makerId });
}

async function cleanupAfterFailure(assets) {
  try {
    await deleteCloudinaryAssets(assets);
  } catch (cleanupError) {
    console.error(`Failed to clean up ${assets.length} media asset(s) after a gift operation failed.`);
  }
}
