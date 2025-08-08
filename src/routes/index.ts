import { Router } from 'express';
import authRoutes from './auth.routes.ts';
import userRoutes from './user.routes.ts';
import { authLimiter } from '../middleware/rateLimiter.ts';

const router = Router();

// Health check route
router.get('/health', (_, res) => {
  res.json({
    success: true,
    message: 'Restaurant API is healthy',
    timestamp: new Date().toISOString(),
  });
});

// API routes
router.use('/auth', authLimiter, authRoutes);
router.use('/users', userRoutes);

export default router;
