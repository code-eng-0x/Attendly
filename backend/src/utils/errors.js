export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'The requested resource was not found.'));
}

export function errorHandler(error, req, res, _next) {
  if (error?.code === '23505') {
    return res.status(409).json({
      error: { code: 'CONFLICT', message: 'A record with these details already exists.' }
    });
  }
  if (error?.code === '23503' || error?.code === '23514') {
    return res.status(400).json({
      error: { code: 'INVALID_REFERENCE', message: 'The record conflicts with related data.' }
    });
  }
  if (typeof error?.code === 'string' && error.code.startsWith('22')) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'One or more values are invalid.' }
    });
  }

  const status = error instanceof AppError ? error.status : 500;
  const code = error instanceof AppError ? error.code : 'INTERNAL_ERROR';
  const message = error instanceof AppError ? error.message : 'An unexpected error occurred.';
  if (status >= 500) console.error(error);
  return res.status(status).json({ error: { code, message } });
}
