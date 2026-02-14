import { Router } from 'express';
import * as controller from '../../controllers/adminAnalyticsController.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.use(requireAdmin);

router.get('/overview', controller.getOverview);

export default router;
