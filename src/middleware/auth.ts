import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.ts';
import { ResponseUtil } from '../utils/response.ts';
import { AuthenticatedRequest } from '../types/api.types.ts';
import { UserRole } from '../generated/prisma/index.ts';
import { prisma } from '../config/database.js';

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

    if (!token) {
      ResponseUtil.unauthorized(res, 'Invalid token format');
      return;
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      ResponseUtil.unauthorized(res, 'Invalid token');
      return;
    }

    // Optional: Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        emailVerified: true,
      },
    });

    if (!user) {
      ResponseUtil.unauthorized(res, 'User not found');
      return;
    }

    if (!user.isActive) {
      ResponseUtil.unauthorized(res, 'Account is deactivated');
      return;
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    console.error('Authentication error:', error);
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
