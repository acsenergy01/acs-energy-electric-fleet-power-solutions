import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import * as leadsService from '../services/leadsService.js';
import { leadUpdateSchema } from '../lib/validation.js';
import { z } from 'zod';

const listQuerySchema = z.object({
  status: z.string().optional(),
  stage: z.string().optional(),
  assignedTo: z.string().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
});

export async function listLeads(req: AuthRequest, res: Response): Promise<void> {
  const query = listQuerySchema.parse(req.query);
  const result = await leadsService.listLeads(query);

  res.json({
    success: true,
    leads: result.leads,
    pagination: result.pagination,
  });
}

export async function getLeadById(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const lead = await leadsService.getLeadById(id);

  if (!lead) {
    res.status(404).json({ error: 'Lead not found' });
    return;
  }

  res.json({
    success: true,
    assessment: lead.assessment,
    files: lead.files,
    activities: lead.activities,
    communications: lead.communications,
    reports: lead.reports,
  });
}

export async function updateLead(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const body = leadUpdateSchema.parse(req.body);
  const user = req.user!;

  const updated = await leadsService.updateLead(id, body, user.id);

  if (!updated) {
    res.status(400).json({ error: 'No valid fields to update' });
    return;
  }

  res.json({
    success: true,
    message: 'Assessment updated successfully',
  });
}
