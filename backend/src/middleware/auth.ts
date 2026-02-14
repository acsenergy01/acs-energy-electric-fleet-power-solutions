import type { Request, Response, NextFunction } from 'express';
import { verifyAuth } from '../lib/auth.js';

export interface AuthRequest extends Request {
  user?: Awaited<ReturnType<typeof verifyAuth>>;
}

export async function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const user = await verifyAuth(req);
  req.user = user ?? undefined;
  next();
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const allowed = ['admin', 'energy_desk', 'super_admin'];
  if (!allowed.includes(req.user.role)) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  next();
}
