import { Router } from 'express';
import {
  verifyGiftAccess,
  getViewerGift,
  submitViewerResponse,
} from '../controllers/viewer.controller.js';
import {
  viewerReadRateLimit,
  viewerResponseRateLimit,
  viewerVerifyRateLimit,
} from '../middleware/viewerRateLimit.js';
import verifyViewer from '../middleware/verifyViewer.js';
import { validateBody } from '../middleware/validate.js';
import { verifyGiftSchema } from '../validators/viewer.validator.js';
import { createResponseSchema } from '../validators/response.validator.js';

const router = Router();

router.post(
  '/:publicId/verify',
  viewerVerifyRateLimit,
  validateBody(verifyGiftSchema),
  verifyGiftAccess,
);
router.get('/:publicId', viewerReadRateLimit, verifyViewer, getViewerGift);
router.post(
  '/:publicId/response',
  viewerResponseRateLimit,
  verifyViewer,
  validateBody(createResponseSchema),
  submitViewerResponse,
);

export default router;
