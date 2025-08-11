// Updated user.routes.ts
import { Router } from 'express';

import { UserController } from '../controllers/user.controller.ts';
import { UserRole } from '../generated/prisma/index.js';
import { authenticate, authorize } from '../middleware/auth.ts';
import {
  validate,
  validateParams,
  validateQuery,
} from '../middleware/validation.ts';
import {
  updateUserSchema,
  locationSchema,
  createUserSchema,
  updateUserByAdminSchema,
  idParamSchema,
  paginationQuerySchema,
  deleteAccountSchema,
} from '../utils/validation.schemas.ts';

const router = Router();
// All user routes require authentication
router.use(authenticate);

// Regular user routes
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
router.delete(
  '/account',
  validate(deleteAccountSchema),
  UserController.deleteOwnAccount
);

// Admin only routes
router.use('/admin', authorize(UserRole.ADMIN));

// Admin user management
router.get(
  '/admin/users',
  validateQuery(paginationQuerySchema),
  UserController.getAllUsers
);

router.get(
  '/admin/users/:id',
  validateParams(idParamSchema),
  UserController.getUserById
);
router.post(
  '/admin/users',
  validate(createUserSchema),
  UserController.createUser
);
router.patch(
  '/admin/users/:id',
  validateParams(idParamSchema),
  validate(updateUserByAdminSchema),
  UserController.updateUser
);
router.patch(
  '/admin/users/:id/toggle-status',
  validateParams(idParamSchema),
  UserController.toggleUserStatus
);
router.delete(
  '/admin/users/:id',
  validateParams(idParamSchema),
  UserController.deleteUser
);

export default router;
