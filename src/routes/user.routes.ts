import { Router } from 'express';
import { UserController } from '../controllers/user.controller.ts';
import { authenticate } from '../middleware/auth.ts';
import { validate } from '../middleware/validation.ts';
import {
  updateUserSchema,
  locationSchema,
} from '../utils/validation.schemas.ts';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/profile', UserController.getUserStats);
router.patch(
  '/profile',
  validate(updateUserSchema),
  UserController.updateProfile
);
router.put(
  '/location',
  validate(locationSchema),
  UserController.updateLocation
);

export default router;
