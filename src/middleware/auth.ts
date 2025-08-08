import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.ts';
import { ResponseUtil } from '../utils/response.ts';
import { AuthenticatedRequest } from '../types/api.types.ts';
import { UserRole } from '../generated/prisma/index.ts';

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ResponseUtil.unauthorized(res, 'No token provided');
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    req.user = decoded;
    return next();
  } catch (error) {
    ResponseUtil.unauthorized(res, 'Invalid token');
    return;
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      ResponseUtil.unauthorized(res, 'User not authenticated');
      return;
    }

    if (roles.length > 0 && !roles.includes(req.user.role)) {
      ResponseUtil.forbidden(res, 'Insufficient permissions');
      return;
    }

    next();
  };
};
