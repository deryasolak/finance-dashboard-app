import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { errorResponse } from '../utils/response.js';
import { isDevelopment } from '../config/index.js';
import { AuthRequest } from './auth.js';

export const errorHandler = (
  error: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  console.error('Error:', error);

  if (error instanceof AppError) {
    return res
      .status(error.statusCode)
      .json(errorResponse(error.message, error.code));
  }

  // Generic error handling
  const statusCode = 500;
  const message = isDevelopment ? error.message : 'Internal server error';

  return res.status(statusCode).json(errorResponse(message, 'INTERNAL_ERROR'));
};

type AsyncRouteHandler = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => Promise<unknown> | unknown;

// Async error wrapper
export const asyncHandler =
  (fn: AsyncRouteHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      void Promise.resolve(fn(req as AuthRequest, res, next)).catch(next);
    } catch (error) {
      next(error);
    }
  };
