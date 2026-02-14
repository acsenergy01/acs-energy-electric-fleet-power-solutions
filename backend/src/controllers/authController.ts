import type { Request, Response } from 'express';
import * as authService from '../services/authService.js';
import { loginSchema, registerSchema } from '../lib/validation.js';

export async function login(req: Request, res: Response): Promise<void> {
  const body = loginSchema.parse(req.body);
  const result = await authService.login(body);

  if (!result) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  res.json({
    success: true,
    token: result.token,
    user: result.user,
  });
}

export async function register(req: Request, res: Response): Promise<void> {
  const body = registerSchema.parse(req.body);

  try {
    const result = await authService.register(body);
    res.status(201).json({
      success: true,
      token: result.token,
      user: result.user,
    });
  } catch (e) {
    const err = e as Error & { code?: string };
    if (err.code === '23505') {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }
    throw e;
  }
}
