import { Router } from 'express';
import authenticate from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validate.js';
import { getDashboard, getMe, updateMe } from '../controllers/user.controller.js';
import { updateUserSchema } from '../validators/user.validator.js';

const router = Router();

router.use(authenticate);
router.get('/me', getMe);
router.patch('/me', validateBody(updateUserSchema), updateMe);
router.get('/dashboard', getDashboard);

export default router;
