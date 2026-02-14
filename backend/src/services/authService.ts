import { db } from '../lib/db.js';
import { hashPassword, comparePassword, generateToken, type JwtPayload } from '../lib/auth.js';
import type { UserRow } from '../types/db.js';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
  };
}

export async function login(input: LoginInput): Promise<LoginResult | null> {
  const result = await db.query<UserRow>(
    'SELECT * FROM users WHERE email = $1 AND is_active = TRUE',
    [input.email]
  );
  if (result.rows.length === 0) return null;

  const user = result.rows[0];
  if (!user.password_hash) return null;

  const valid = await comparePassword(input.password, user.password_hash);
  if (!valid) return null;

  await db.query(
    'UPDATE users SET last_login = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
    [user.id]
  );

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  const token = generateToken(payload);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
  };
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  company?: string;
}

export async function register(input: RegisterInput): Promise<LoginResult> {
  const passwordHash = await hashPassword(input.password);
  const result = await db.query<UserRow>(
    `INSERT INTO users (email, password_hash, full_name, phone, company, role)
     VALUES ($1, $2, $3, $4, $5, 'customer')
     RETURNING *`,
    [
      input.email,
      passwordHash,
      input.fullName ?? null,
      input.phone ?? null,
      input.company ?? null,
    ]
  );
  const user = result.rows[0];

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  const token = generateToken(payload);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
  };
}
