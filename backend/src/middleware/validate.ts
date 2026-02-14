import type { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      Object.assign(req, { body: schema.parse(req.body) as T });
      next();
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: e.errors.map((err) => ({ path: err.path.join('.'), message: err.message })),
        });
        return;
      }
      next(e);
    }
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      Object.assign(req, { query: schema.parse(req.query) as T });
      next();
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json({
          error: 'Invalid query parameters',
          details: e.errors.map((err) => ({ path: err.path.join('.'), message: err.message })),
        });
        return;
      }
      next(e);
    }
  };
}
