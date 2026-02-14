import { Router } from 'express';
import * as controller from '../../controllers/adminLeadsController.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { leadUpdateSchema } from '../../lib/validation.js';

const router = Router();

router.use(authMiddleware);
router.use(requireAdmin);

router.get('/', controller.listLeads);
router.get('/:id', controller.getLeadById);
router.put('/:id', validateBody(leadUpdateSchema), controller.updateLead);

export default router;
