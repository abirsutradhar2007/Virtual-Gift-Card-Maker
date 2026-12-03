import Gift from '../models/Gift.js';
import ApiError from '../utils/ApiError.js';
import { compareAccessCode } from '../services/accessCode.service.js';
import { createGiftResponse as saveGiftResponse } from '../services/response.service.js';
import { createViewerToken } from '../services/viewerToken.service.js';

export async function verifyGiftAccess(req, res, next) {
  try {
    const gift = await Gift.findOne({
      publicId: req.params.publicId,
      status: 'active',
    }).select('_id publicId status +accessCodeHash');

    if (!gift) {
      return next(new ApiError(404, 'GIFT_NOT_FOUND', 'This gift is unavailable.'));
    }

    if (!(await compareAccessCode(req.body.accessCode, gift.accessCodeHash))) {
      return next(new ApiError(401, 'INVALID_ACCESS_CODE', 'The access code is incorrect.'));
    }

    const viewerToken = createViewerToken(gift._id);
    return res.json(viewerToken);
  } catch (error) {
    return next(error);
  }
}

export async function getViewerGift(req, res, next) {
  try {
    const gift = await Gift.findOne({
      publicId: req.params.publicId,
      status: 'active',
    }).select('publicId title recipientName wishStatement heroImage photos letter audio surprise status');

    if (!gift || req.viewer.giftId !== gift._id.toString()) {
      return next(new ApiError(404, 'GIFT_NOT_FOUND', 'This gift is unavailable.'));
    }

    return res.json({
      gift: {
        publicId: gift.publicId,
        title: gift.title,
        recipientName: gift.recipientName,
        wishStatement: gift.wishStatement,
        heroImage: { url: gift.heroImage.url },
        photos: gift.photos.map((photo) => ({
          url: photo.url,
          caption: photo.caption,
        })),
        letter: gift.letter,
        audio: gift.audio ? { url: gift.audio.url } : null,
        surprise: {
          enabled: Boolean(gift.surprise?.enabled),
          question: gift.surprise?.question?.trim() ?? '',
          noButtonEnabled: Boolean(gift.surprise?.noButtonEnabled),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function submitViewerResponse(req, res, next) {
  try {
    const gift = await Gift.findOne({
      publicId: req.params.publicId,
      status: 'active',
    }).select('_id publicId status surprise');

    if (!gift || req.viewer.giftId !== gift._id.toString()) {
      return next(new ApiError(404, 'GIFT_NOT_FOUND', 'This gift is unavailable.'));
    }

    if (gift.surprise?.enabled && !req.body.answer) {
      return next(new ApiError(400, 'ANSWER_REQUIRED', 'Choose Yes or No before sending a response.'));
    }

    if (req.body.answer === 'no' && !gift.surprise?.noButtonEnabled) {
      return next(new ApiError(400, 'ANSWER_NOT_ALLOWED', 'This gift does not accept a No answer.'));
    }

    const response = await saveGiftResponse({
      giftId: gift._id,
      viewerSessionId: req.viewer.viewerSessionId,
      answer: req.body.answer,
      thankYouMessage: req.body.thankYouMessage,
    });

    return res.status(201).json({
      response: {
        id: response._id,
        answer: response.answer,
        thankYouMessage: response.thankYouMessage ?? null,
        submittedAt: response.submittedAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}
