import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../utils/errors.js';

function buildSession(userId) {
  const sessionId = randomUUID();
  const token = jwt.sign(
    { sub: userId, jti: sessionId },
    env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: env.JWT_EXPIRES_IN }
  );
  const claims = jwt.decode(token);
  if (!claims || typeof claims === 'string' || typeof claims.exp !== 'number') {
    throw new Error('JWT expiration was not generated.');
  }
  return { sessionId, token, expiresAt: new Date(claims.exp * 1000) };
}

async function createSession(userId) {
  const session = buildSession(userId);
  await pool.query(
    'INSERT INTO auth_sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [session.sessionId, userId, session.expiresAt]
  );
  return session.token;
}

export const register = asyncHandler(async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [req.body.name.trim(), req.body.email.toLowerCase(), passwordHash]
    );
    const user = result.rows[0];
    const session = buildSession(user.id);
    await client.query(
      'INSERT INTO auth_sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
      [session.sessionId, user.id, session.expiresAt]
    );
    await client.query('COMMIT');
    res.status(201).json({ data: { user, token: session.token } });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

export const login = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [req.body.email.toLowerCase()]
  );
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }
  const token = await createSession(user.id);
  res.json({ data: { user: { id: user.id, name: user.name, email: user.email }, token } });
});

export const logout = asyncHandler(async (req, res) => {
  await pool.query(
    'UPDATE auth_sessions SET revoked_at = now() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL',
    [req.user.sessionId, req.user.id]
  );
  res.status(204).end();
});
