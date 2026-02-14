import { Router } from 'express';
import assessmentRoutes from './public/assessment.js';
import configRoutes from './public/config.js';
import authRoutes from './auth.js';
import leadsRoutes from './admin/leads.js';
import analyticsRoutes from './admin/analytics.js';

const router = Router();

router.use('/public/assessment', assessmentRoutes);
router.use('/public/config', configRoutes);
router.use('/auth', authRoutes);
router.use('/admin/leads', leadsRoutes);
router.use('/admin/analytics', analyticsRoutes);

export default router;
