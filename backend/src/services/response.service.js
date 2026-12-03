import GiftResponse from '../models/GiftResponse.js';
import ApiError from '../utils/ApiError.js';

export async function createGiftResponse({ giftId, viewerSessionId, answer, thankYouMessage }) {
  try {
    return await GiftResponse.create({
      giftId,
      viewerSessionId,
      ...(answer ? { answer } : {}),
      thankYouMessage,
      submittedAt: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        'RESPONSE_ALREADY_SUBMITTED',
        'This viewer session has already submitted a response.',
      );
    }

    throw error;
  }
}
