import { Request, Response, NextFunction } from 'express';
import { JwtService, JwtPayload } from '../utils/jwt.js';
import { AuthenticationError } from '../utils/errors.js';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const authMiddleware = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);
    const payload = JwtService.verify(token);
    req.user = payload;
    next();
  } catch (error) {
    next(
      error instanceof AuthenticationError
        ? error
        : new AuthenticationError('Invalid token')
    );
  }
};
