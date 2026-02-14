import { Router } from 'express';
import * as controller from '../../controllers/publicAssessmentController.js';
import { validateBody } from '../../middleware/validate.js';
import { assessmentStartSchema, siteDetailsSchema, unlockReportSchema } from '../../lib/validation.js';
import { uploadSingle } from '../../middleware/upload.js';

const router = Router();

router.post('/start', uploadSingle, validateBody(assessmentStartSchema), controller.startAssessment);

router.post(
  '/site-details',
  validateBody(siteDetailsSchema),
  controller.siteDetails
);

router.get('/:id/preview', controller.getAssessmentPreview);

router.post(
  '/unlock-report',
  validateBody(unlockReportSchema),
  controller.unlockReport
);

export default router;
