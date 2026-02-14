import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../lib/validation.js';

const router = Router();

router.post('/login', validateBody(loginSchema), controller.login);
router.post('/register', validateBody(registerSchema), controller.register);

export default router;
