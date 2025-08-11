
import { AuthService } from '../services/auth.service.ts';
import { ResponseUtil } from '../utils/response.ts';

import type { AuthenticatedRequest } from '../types/api.types.ts';
import type { Request, Response } from 'express';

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
      if (!req.user?.userId) {
        // FIX: Check for userId specifically
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }
      const profile = await AuthService.getProfile(req.user.userId);
      return ResponseUtil.success(
        res,
        profile,
        'Profile retrieved successfully'
      );
    } catch (error) {
      console.error('Profile fetch error:', error); // Add logging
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

  static async forgotPassword(req: Request, res: Response) {
    try {
      const result = await AuthService.forgotPassword(req.body.email);
      return ResponseUtil.success(
        res,
        result,
        'Password reset instructions sent to your email'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to process request';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;
      const result = await AuthService.resetPassword(token, newPassword);
      return ResponseUtil.success(res, result, 'Password reset successfully');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Password reset failed';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async changePassword(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }
      const { currentPassword, newPassword } = req.body;
      const result = await AuthService.changePassword(
        req.user.userId,
        currentPassword,
        newPassword
      );
      return ResponseUtil.success(res, result, 'Password changed successfully');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to change password';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async verifyEmail(req: Request, res: Response) {
    try {
      const {token} = req.params;

      if (!token) {
        return ResponseUtil.error(res, 'Token is required', 400);
      }

      const result = await AuthService.verifyEmail(token);
      return ResponseUtil.success(res, result, 'Email verified successfully');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Email verification failed';
      return ResponseUtil.error(res, message, 400);
    }
  }

  static async resendVerification(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const result = await AuthService.resendVerificationEmail(email);
      return ResponseUtil.success(
        res,
        result,
        'Verification email sent successfully'
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to send verification email';
      return ResponseUtil.error(res, message, 400);
    }
  }
}
