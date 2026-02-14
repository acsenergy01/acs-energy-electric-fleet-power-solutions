import type { Request, Response } from 'express';
import * as assessmentService from '../services/assessmentService.js';
import { assessmentStartSchema, siteDetailsSchema, unlockReportSchema } from '../lib/validation.js';
import { validateFile } from '../lib/validation.js';

export async function startAssessment(req: Request, res: Response): Promise<void> {
  const body = assessmentStartSchema.parse(req.body);
  const billFile = req.file as Express.Multer.File | undefined;

  if (billFile) {
    const validation = validateFile(billFile);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }
  }

  const ip = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || 'unknown';
  const userAgent = req.headers['user-agent'];

  const result = await assessmentService.createAssessment(
    {
      state: body.state,
      discom: body.discom,
      consumerNumber: body.consumerNumber,
      billFile,
      source: (req.body as Record<string, string>).source,
      utm_source: (req.body as Record<string, string>).utm_source,
      utm_medium: (req.body as Record<string, string>).utm_medium,
      utm_campaign: (req.body as Record<string, string>).utm_campaign,
    },
    { ip, userAgent }
  );

  res.status(201).json({
    success: true,
    assessmentId: result.id,
    message: result.message,
  });
}

export async function siteDetails(req: Request, res: Response): Promise<void> {
  const body = siteDetailsSchema.parse(req.body);

  const result = await assessmentService.updateSiteDetails({
    assessmentId: body.assessmentId,
    siteName: body.siteName,
    siteAddress: body.siteAddress,
    city: body.city,
    pincode: body.pincode,
    connectionType: body.connectionType,
    contractDemandKw: body.contractDemandKw ?? undefined,
    connectedLoadKw: body.connectedLoadKw ?? undefined,
    avgMonthlyUnits: body.avgMonthlyUnits ?? undefined,
    avgMonthlyBill: body.avgMonthlyBill ?? undefined,
    numChargers: body.numChargers ?? undefined,
    numBuses: body.numBuses ?? undefined,
    fleetType: body.fleetType,
  });

  res.json({
    success: true,
    message: 'Site details saved successfully',
    savingsPreview: result.savingsPreview,
  });
}

export async function unlockReport(req: Request, res: Response): Promise<void> {
  const body = unlockReportSchema.parse(req.body);

  const result = await assessmentService.unlockReport({
    assessmentId: body.assessmentId,
    name: body.name,
    email: body.email,
    phone: body.phone,
    company: body.company,
  });

  res.json({
    success: true,
    reportUrl: result.reportUrl,
    message: result.message,
  });
}

export async function getAssessmentPreview(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const preview = await assessmentService.getAssessmentPreview(id);

  if (!preview) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }

  res.json(preview);
}
