import ApiError from '../utils/ApiError.js';
import {
  buildGiftShareUrl,
  createGift as createGiftRecord,
  deleteGift as deleteGiftRecord,
  updateGift as updateGiftRecord,
} from '../services/gift.service.js';
import Gift from '../models/Gift.js';
import GiftResponse from '../models/GiftResponse.js';

function serializeGift(gift, responses = []) {
  return {
    id: gift._id,
    publicId: gift.publicId,
    shareUrl: buildGiftShareUrl(gift.publicId),
    title: gift.title,
    recipientName: gift.recipientName,
    wishStatement: gift.wishStatement,
    heroImage: gift.heroImage,
    photos: gift.photos,
    letter: gift.letter,
    audio: gift.audio ?? null,
    surprise: gift.surprise,
    responses: responses.map((response) => ({
      id: response._id,
      answer: response.answer ?? null,
      thankYouMessage: response.thankYouMessage ?? null,
      submittedAt: response.submittedAt,
    })),
    status: gift.status,
    createdAt: gift.createdAt,
    updatedAt: gift.updatedAt,
  };
}

export async function createGift(req, res, next) {
  try {
    const result = await createGiftRecord(req.user, req.body, req.files);
    return res.status(201).json({
      gift: serializeGift(result.gift),
      accessCode: result.accessCode,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listGifts(req, res, next) {
  try {
    const gifts = await Gift.find({ makerId: req.user._id }).sort({ createdAt: -1 });
    const giftIds = gifts.map((gift) => gift._id);
    const responses = await GiftResponse.find({ giftId: { $in: giftIds } })
      .sort({ submittedAt: -1 })
      .lean();

    return res.json({
      gifts: gifts.map((gift) => {
        const giftResponses = responses.filter(
          (response) => response.giftId.toString() === gift._id.toString(),
        );
        return serializeGift(gift, giftResponses);
      }),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getGift(req, res, next) {
  try {
    const responses = await GiftResponse.find({ giftId: req.gift._id })
      .sort({ submittedAt: -1 })
      .lean();
    return res.json({ gift: serializeGift(req.gift, responses) });
  } catch (error) {
    return next(error);
  }
}

export async function updateGift(req, res, next) {
  try {
    if (
      Object.keys(req.body).length === 0
      && Object.keys(req.files ?? {}).length === 0
    ) {
      return next(new ApiError(400, 'EMPTY_UPDATE', 'Provide gift fields or media to update.'));
    }

    const gift = await updateGiftRecord(req.gift, req.body, req.files ?? {});
    return res.json({ gift: serializeGift(gift) });
  } catch (error) {
    return next(error);
  }
}

export async function removeGift(req, res, next) {
  try {
    await deleteGiftRecord(req.gift);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export async function listGiftResponses(req, res, next) {
  try {
    const responses = await GiftResponse.find({ giftId: req.gift._id })
      .sort({ submittedAt: -1 })
      .select('answer thankYouMessage submittedAt');

    return res.json({
      responses: responses.map((response) => ({
        id: response._id,
        answer: response.answer,
        thankYouMessage: response.thankYouMessage ?? null,
        submittedAt: response.submittedAt,
      })),
    });
  } catch (error) {
    return next(error);
  }
}
