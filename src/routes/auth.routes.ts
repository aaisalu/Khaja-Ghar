import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.ts';
import { validate } from '../middleware/validation.ts';
import { authenticate } from '../middleware/auth.ts';
import { registerSchema, loginSchema } from '../utils/validation.schemas.ts';
const router = Router();

// Public routes
router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);

// Protected routes
router.get('/profile', authenticate, AuthController.getProfile);
router.post('/logout', authenticate, AuthController.logout);

export default router;
