import Gift from '../models/Gift.js';
import GiftResponse from '../models/GiftResponse.js';

function serializeUser(user) {
  return {
    id: user._id,
    email: user.email,
    displayName: user.displayName ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function getMe(req, res) {
  return res.json({ user: serializeUser(req.user) });
}

export async function updateMe(req, res, next) {
  try {
    req.user.displayName = req.body.displayName ?? undefined;
    await req.user.save();
    return res.json({ user: serializeUser(req.user) });
  } catch (error) {
    return next(error);
  }
}

export async function getDashboard(req, res, next) {
  try {
    const makerId = req.user._id;

    const [totalGifts, activeGifts, recentGifts, responseCount] = await Promise.all([
      Gift.countDocuments({ makerId }),
      Gift.countDocuments({ makerId, status: 'active' }),
      Gift.find({ makerId })
        .select('_id publicId title recipientName status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      GiftResponse
        .aggregate([
          {
            $lookup: {
              from: Gift.collection.name,
              localField: 'giftId',
              foreignField: '_id',
              as: 'gift',
            },
          },
          { $unwind: '$gift' },
          { $match: { 'gift.makerId': makerId } },
          { $count: 'total' },
        ])
    ]);

    return res.json({
      dashboard: {
        totalGifts,
        activeGifts,
        totalViewerResponses: responseCount[0]?.total ?? 0,
        recentGifts,
      },
    });
  } catch (error) {
    return next(error);
  }
}
