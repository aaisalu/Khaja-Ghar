import { Router } from 'express';

import { AuthController } from '../controllers/auth.controller.ts';
import { authenticate } from '../middleware/auth.ts';
import { authLimiter } from '../middleware/rateLimiter.ts';
import { validate } from '../middleware/validation.ts';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  resendVerificationSchema,
} from '../utils/validation.schemas.ts';

const router = Router();

// Public routes (with rate limiting)
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  AuthController.register
);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  AuthController.forgotPassword
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  AuthController.resetPassword
);
router.post(
  '/resend-verification',
  authLimiter,
  validate(resendVerificationSchema),
  AuthController.resendVerification
);
router.get('/verify-email/:token', AuthController.verifyEmail);

// Protected routes
router.get('/profile', authenticate, AuthController.getProfile);
router.post('/logout', authenticate, AuthController.logout);
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  AuthController.changePassword
);

export default router;
