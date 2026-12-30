import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const getAccount = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [req.user.id]
  );
  res.json({ data: result.rows[0] });
});

export const updateAccount = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'UPDATE users SET name = $1, updated_at = now() WHERE id = $2 RETURNING id, name, email, created_at',
    [req.body.name.trim(), req.user.id]
  );
  res.json({ data: result.rows[0] });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!(await bcrypt.compare(req.body.currentPassword, result.rows[0].password_hash))) {
    throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect.');
  }
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2', [
      passwordHash,
      req.user.id
    ]);
    await client.query(
      'UPDATE auth_sessions SET revoked_at = now() WHERE user_id = $1 AND id <> $2 AND revoked_at IS NULL',
      [req.user.id, req.user.sessionId]
    );
    await client.query('COMMIT');
    res.status(204).end();
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
