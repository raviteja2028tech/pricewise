import { AppError } from '../utils/asyncHandler.js';

export function notFound(req, res, next) {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
}
