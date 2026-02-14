import { Router } from 'express';
import * as controller from '../../controllers/configController.js';

const router = Router();

router.get('/:type', controller.getConfig);

export default router;
