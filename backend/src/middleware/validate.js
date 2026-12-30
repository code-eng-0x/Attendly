import { AppError } from '../utils/errors.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError(400, 'VALIDATION_ERROR', result.error.issues[0]?.message ?? 'Invalid request.'));
    }
    req.body = result.data;
    next();
  };
}
