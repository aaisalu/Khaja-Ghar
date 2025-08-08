import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.ts';
import { ResponseUtil } from '../utils/response.ts';
import { AuthenticatedRequest } from '../types/api.types.ts';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const result = await AuthService.register(req.body);
      return ResponseUtil.created(res, result, 'User registered successfully');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Registration failed';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const result = await AuthService.login(req.body);
      return ResponseUtil.success(res, result, 'Login successful');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      return ResponseUtil.error(res, message, 401);
    }
  }

  static async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const profile = await AuthService.getProfile(req.user.userId);
      return ResponseUtil.success(
        res,
        profile,
        'Profile retrieved successfully'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get profile';
      return ResponseUtil.error(res, message, 404);
    }
  }

  static async logout(_: Request, res: Response) {
    // Since we're using stateless JWT tokens, logout is handled on the client side
    // by removing the token. Here we just send a success response.
    return ResponseUtil.success(res, null, 'Logged out successfully');
  }
}
