import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import * as analyticsService from '../services/analyticsService.js';

export async function getOverview(_req: AuthRequest, res: Response): Promise<void> {
  const overview = await analyticsService.getAnalyticsOverview();
  res.json({
    success: true,
    metrics: overview.metrics,
    leadsByStatus: overview.leadsByStatus,
    leadsByStage: overview.leadsByStage,
    monthlyTrends: overview.monthlyTrends,
    topStates: overview.topStates,
  });
}
