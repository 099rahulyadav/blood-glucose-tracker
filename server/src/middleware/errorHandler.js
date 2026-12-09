import { AppError } from '../utils/errors.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof SyntaxError && error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must be valid JSON.' });
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({
      message: error.message,
      ...(error.details ? { errors: error.details } : {}),
    });
  }

  if (error?.code === '23505') {
    return res.status(409).json({ message: 'This record already exists.' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
