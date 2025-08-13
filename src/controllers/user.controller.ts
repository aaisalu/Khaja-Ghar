import { UserService } from '../services/user.service.ts';
import { ResponseUtil } from '../utils/response.ts';

import type {
  AuthenticatedRequest,
  PaginationQuery,
} from '../types/api.types.ts';
import type { Response } from 'express';

export class UserController {
  static async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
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
      console.error('Profile update error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to update profile';
      return ResponseUtil.error(res, message);
    }
  }

  static async updateLocation(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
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
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }
      const userWithStats = await UserService.getUserWithStats(req.user.userId);
      return ResponseUtil.success(
        res,
        userWithStats,
        'User stats retrieved successfully'
      );
    } catch (error) {
      console.error('Get user stats error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get user stats';
      return ResponseUtil.error(res, message, 404);
    }
  }

  static async getAllUsers(
    req: AuthenticatedRequest & { query: PaginationQuery },
    res: Response
  ) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      // FIX: The query should already be validated and transformed by validateQuery middleware
      const page = (req.query as any).page || 1; // Cast because validateQuery transforms it
      const limit = (req.query as any).limit || 10;

      const result = await UserService.getAllUsers(page, limit);
      return ResponseUtil.success(res, result, 'Users retrieved successfully');
    } catch (error) {
      console.error('Get all users error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get users';
      return ResponseUtil.error(res, message);
    }
  }

  static async getUserById(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const userId = (req.params as any).id; // Cast because validateParams transforms it

      const user = await UserService.getUserById(userId);
      return ResponseUtil.success(res, user, 'User retrieved successfully');
    } catch (error) {
      console.error('Get user by ID error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get user';
      return ResponseUtil.error(res, message, 404);
    }
  }

  static async createUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const user = await UserService.createUser(req.body);
      return ResponseUtil.created(res, user, 'User created successfully');
    } catch (error) {
      console.error('Create user error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to create user';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async updateUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const userId = (req.params as any).id; // Already validated by middleware

      const user = await UserService.updateUser(userId, req.body);
      return ResponseUtil.success(res, user, 'User updated successfully');
    } catch (error) {
      console.error('Update user error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to update user';
      return ResponseUtil.error(res, message);
    }
  }

  static async deleteUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const userId = (req.params as any).id; // Already validated by middleware

      // Prevent admin from deleting themselves
      if (userId === req.user.userId) {
        return ResponseUtil.error(res, 'Cannot delete your own account', 400);
      }

      await UserService.deleteUser(userId);
      return ResponseUtil.success(res, null, 'User deleted successfully');
    } catch (error) {
      console.error('Delete user error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to delete user';
      return ResponseUtil.error(res, message);
    }
  }

  static async toggleUserStatus(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const userId = (req.params as any).id; // Already validated by middleware

      // Prevent admin from deactivating themselves
      if (userId === req.user.userId) {
        return ResponseUtil.error(
          res,
          'Cannot deactivate your own account',
          400
        );
      }

      const user = await UserService.toggleUserStatus(userId);
      return ResponseUtil.success(
        res,
        user,
        'User status updated successfully'
      );
    } catch (error) {
      console.error('Toggle user status error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to update user status';
      return ResponseUtil.error(res, message);
    }
  }

  static async deleteOwnAccount(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const { password } = req.body;
      if (!password) {
        return ResponseUtil.error(res, 'Password confirmation required', 400);
      }

      await UserService.deleteOwnAccount(req.user.userId, password);
      return ResponseUtil.success(res, null, 'Account deleted successfully');
    } catch (error) {
      console.error('Delete own account error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to delete account';
      return ResponseUtil.error(res, message);
    }
  }
}
