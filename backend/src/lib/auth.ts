import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request } from 'express';
import { db } from './db.js';
import { config } from '../config/index.js';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiry as string,
  } as jwt.SignOptions);
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    return decoded as JwtPayload;
  } catch {
    return null;
  }
}

export async function verifyAuth(request: Request): Promise<{
  id: string;
  email: string;
  full_name: string | null;
  role: string;
} | null> {
  const token =
    request.headers.authorization?.replace('Bearer ', '') ??
    (request as Request & { cookies?: { token?: string } }).cookies?.token;

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const result = await db.query<{
    id: string;
    email: string;
    full_name: string | null;
    role: string;
  }>(
    'SELECT id, email, full_name, role FROM users WHERE id = $1 AND is_active = TRUE',
    [decoded.userId]
  );

  return result.rows[0] ?? null;
}

export function requireRole(...allowedRoles: string[]) {
  return (req: Request & { user?: Awaited<ReturnType<typeof verifyAuth>> }) => {
    const user = req.user;
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };
}
