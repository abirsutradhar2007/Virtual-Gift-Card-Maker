import mongoose from 'mongoose';
import Gift from '../models/Gift.js';
import ApiError from '../utils/ApiError.js';

export default async function requireOwnedGift(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.giftId)) {
    return next(new ApiError(400, 'INVALID_GIFT_ID', 'The gift ID is invalid.'));
  }

  try {
    const gift = await Gift.findOne({
      _id: req.params.giftId,
      makerId: req.user._id,
    });

    if (!gift) {
      return next(new ApiError(404, 'GIFT_NOT_FOUND', 'Gift not found.'));
    }

    req.gift = gift;
    return next();
  } catch (error) {
    return next(error);
  }
}
