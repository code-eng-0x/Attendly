import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authorization = req.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  }

  let claims;
  try {
    claims = jwt.verify(authorization.slice(7), env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or has expired.');
  }
  if (typeof claims !== 'object' || !claims.sub || !claims.jti) {
    throw new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or has expired.');
  }

  const session = await pool.query(
    `SELECT user_id FROM auth_sessions
     WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL AND expires_at > now()`,
    [claims.jti, claims.sub]
  );
  if (!session.rowCount) throw new AppError(401, 'SESSION_ENDED', 'Your session has ended. Please sign in again.');
  req.user = { id: session.rows[0].user_id, sessionId: claims.jti };
  next();
});
