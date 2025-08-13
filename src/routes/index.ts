import { Router } from 'express';

import { authLimiter } from '../middleware/rateLimiter.ts';

import authRoutes from './auth.routes.ts';
import restaurantRoutes from './restaurant.routes.ts';
import userRoutes from './user.routes.ts';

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
router.use('/restaurants', restaurantRoutes);

export default router;
