import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import { uploadGiftMedia, validateGiftMedia } from '../middleware/upload.js';
import requireOwnedGift from '../middleware/requireOwnedGift.js';
import { validateBody } from '../middleware/validate.js';
import {
  createGift,
  getGift,
  listGifts,
  listGiftResponses,
  removeGift,
  updateGift,
} from '../controllers/gift.controller.js';
import { createGiftSchema, updateGiftSchema } from '../validators/gift.validator.js';

const router = Router();

router.use(authenticate);
router.post(
  '/',
  uploadGiftMedia,
  validateGiftMedia({ requireHeroImage: true }),
  validateBody(createGiftSchema),
  createGift,
);
router.get('/', listGifts);
router.get('/:giftId/responses', requireOwnedGift, listGiftResponses);
router.get('/:giftId', requireOwnedGift, getGift);
router.patch(
  '/:giftId',
  requireOwnedGift,
  uploadGiftMedia,
  validateGiftMedia(),
  validateBody(updateGiftSchema),
  updateGift,
);
router.delete('/:giftId', requireOwnedGift, removeGift);

export default router;
