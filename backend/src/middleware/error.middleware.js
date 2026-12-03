import { errorResponse } from '../utils/response.js';

export function errorHandler(err, req, res, next) {
  console.error('[Error Middleware]', err);

  if (err.name === 'ZodError') {
    return errorResponse(res, 'Validation Error', 400, err.errors);
  }

  if (err.name === 'MulterError') {
    return errorResponse(res, `Upload Error: ${err.message}`, 400);
  }

  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Authentication token has expired', 401);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return errorResponse(res, message, statusCode);
}
