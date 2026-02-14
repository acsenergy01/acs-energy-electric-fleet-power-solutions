import type { Request, Response, NextFunction } from 'express';
import { config } from '../config/index.js';

export function errorHandler(
  err: Error & { statusCode?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let status = err.statusCode ?? 500;
  let message = err.message;

  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'File too large';
  } else if (err.code === 'LIMIT_UNEXPECTED_FILE' || message.includes('Invalid file type')) {
    status = 400;
    message = message || 'Invalid file type';
  }

  if (status === 500 && config.env === 'production') {
    message = 'Internal server error';
  }
  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({
    error: message,
    ...(config.env === 'development' && { stack: err.stack }),
  });
}
