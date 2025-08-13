import { Router } from 'express';

import { RestaurantController } from '../controllers/restaurant.controller.js';
import { UserRole } from '../generated/prisma/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  validate,
  validateParams,
  validateQuery,
} from '../middleware/validation.js';
import {
  createRestaurantSchema,
  updateRestaurantSchema,
  createRatingSchema,
  updateRatingSchema,
  restaurantSearchQuerySchema,
  restaurantPaginationQuerySchema,
  idParamSchema,
} from '../utils/validation.schemas.js';

const router = Router();

// Public routes (no authentication required)
router.get(
  '/',
  validateQuery(restaurantSearchQuerySchema),
  RestaurantController.getAllRestaurants
);

router.get(
  '/:id',
  validateParams(idParamSchema),
  RestaurantController.getRestaurantById
);

router.get(
  '/:id/ratings',
  validateParams(idParamSchema),
  validateQuery(restaurantPaginationQuerySchema),
  RestaurantController.getRestaurantRatings
);

// All routes below require authentication
router.use(authenticate);

// User favorite routes
router.post(
  '/:id/favorites',
  validateParams(idParamSchema),
  RestaurantController.addToFavorites
);

router.delete(
  '/:id/favorites',
  validateParams(idParamSchema),
  RestaurantController.removeFromFavorites
);

router.get(
  '/user/favorites',
  validateQuery(restaurantPaginationQuerySchema),
  RestaurantController.getFavorites
);

// User rating routes
router.post(
  '/:id/ratings',
  validateParams(idParamSchema),
  validate(createRatingSchema),
  RestaurantController.addRating
);

router.patch(
  '/:id/ratings',
  validateParams(idParamSchema),
  validate(updateRatingSchema),
  RestaurantController.updateRating
);

router.delete(
  '/:id/ratings',
  validateParams(idParamSchema),
  RestaurantController.deleteRating
);

// Owner and Admin routes (requires OWNER or ADMIN role)
router.use('/owner', authorize(UserRole.OWNER, UserRole.ADMIN));

// Owner restaurant management
router.get(
  '/owner/my-restaurants',
  validateQuery(restaurantPaginationQuerySchema),
  RestaurantController.getOwnerRestaurants
);

router.post(
  '/owner/restaurants',
  validate(createRestaurantSchema),
  RestaurantController.createRestaurant
);

router.patch(
  '/owner/restaurants/:id',
  validateParams(idParamSchema),
  validate(updateRestaurantSchema),
  RestaurantController.updateRestaurant
);

router.delete(
  '/owner/restaurants/:id',
  validateParams(idParamSchema),
  RestaurantController.deleteRestaurant
);

// Note: Update and delete can also be accessed directly without /owner prefix
// but with proper authorization checking in the service layer
router.patch(
  '/:id',
  authorize(UserRole.OWNER, UserRole.ADMIN),
  validateParams(idParamSchema),
  validate(updateRestaurantSchema),
  RestaurantController.updateRestaurant
);

router.delete(
  '/:id',
  authorize(UserRole.OWNER, UserRole.ADMIN),
  validateParams(idParamSchema),
  RestaurantController.deleteRestaurant
);

export default router;
