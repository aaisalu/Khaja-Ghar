import { Response } from 'express';
import { UserService } from '../services/user.service.ts';
import { ResponseUtil } from '../utils/response.ts';
import { AuthenticatedRequest } from '../types/api.types.ts';

export class UserController {
  static async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const updatedUser = await UserService.updateProfile(
        req.user.userId,
        req.body
      );
      return ResponseUtil.success(
        res,
        updatedUser,
        'Profile updated successfully'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to update profile';
      return ResponseUtil.error(res, message);
    }
  }

  static async updateLocation(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const location = await UserService.updateLocation(
        req.user.userId,
        req.body
      );
      return ResponseUtil.success(
        res,
        location,
        'Location updated successfully'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to update location';
      return ResponseUtil.error(res, message);
    }
  }

  static async getUserStats(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const userWithStats = await UserService.getUserWithStats(req.user.userId);
      return ResponseUtil.success(
        res,
        userWithStats,
        'User stats retrieved successfully'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get user stats';
      return ResponseUtil.error(res, message, 404);
    }
  }
}
