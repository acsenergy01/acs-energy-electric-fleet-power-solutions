import type { Request, Response } from 'express';
import * as configService from '../services/configService.js';

export async function getConfig(req: Request, res: Response): Promise<void> {
  const rawType = (req.params.type ?? '').toLowerCase();
  const parentState = (req.query.parent as string) ?? (req.query.state as string);
  const type = rawType === 'discoms' ? 'discom' : rawType === 'states' ? 'state' : rawType;

  if (type !== 'state' && type !== 'discom') {
    res.status(400).json({ error: 'Invalid config type. Use "states" or "discoms".' });
    return;
  }

  const items =
    type === 'discom' && parentState
      ? await configService.getDiscoms(parentState)
      : await configService.getConfigByType(type);

  res.json(items);
}
