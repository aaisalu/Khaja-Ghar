import { RestaurantService } from '../services/restaurant.service.js';
import { ResponseUtil } from '../utils/response.js';

import type {
  AuthenticatedRequest,
  PaginationQuery,
} from '../types/api.types.js';
import type { Response } from 'express';

interface RestaurantQueryParams extends PaginationQuery {
  search?: string;
  cuisine?: string;
}

export class RestaurantController {
  // Public routes - Get all restaurants with pagination and search
  static async getAllRestaurants(
    req: AuthenticatedRequest & {
      query: RestaurantQueryParams;
    },
    res: Response
  ) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const { search, cuisine } = req.query;

      const result = await RestaurantService.getAllRestaurants({
        page,
        limit,
        search,
        cuisine,
      });

      return ResponseUtil.success(
        res,
        result,
        'Restaurants retrieved successfully'
      );
    } catch (error) {
      console.error('Get restaurants error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get restaurants';
      return ResponseUtil.error(res, message);
    }
  }

  // Get restaurant by ID
  static async getRestaurantById(req: AuthenticatedRequest, res: Response) {
    try {
      const restaurantId = req.params.id;
      const restaurant =
        await RestaurantService.getRestaurantById(restaurantId);

      return ResponseUtil.success(
        res,
        restaurant,
        'Restaurant retrieved successfully'
      );
    } catch (error) {
      console.error('Get restaurant error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get restaurant';
      return ResponseUtil.error(res, message, 404);
    }
  }

  // Owner routes - Create restaurant (Owner/Admin only)
  static async createRestaurant(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurant = await RestaurantService.createRestaurant(
        req.user.userId,
        req.body
      );
      return ResponseUtil.created(
        res,
        restaurant,
        'Restaurant created successfully'
      );
    } catch (error) {
      console.error('Create restaurant error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to create restaurant';
      return ResponseUtil.error(res, message, 400);
    }
  }

  // Get owner's restaurants
  static async getOwnerRestaurants(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);

      const result = await RestaurantService.getRestaurantsByOwner(
        req.user.userId,
        page,
        limit
      );
      return ResponseUtil.success(
        res,
        result,
        'Owner restaurants retrieved successfully'
      );
    } catch (error) {
      console.error('Get owner restaurants error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to get owner restaurants';
      return ResponseUtil.error(res, message);
    }
  }

  // Update restaurant (Owner of restaurant or Admin)
  static async updateRestaurant(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      const restaurant = await RestaurantService.updateRestaurant(
        restaurantId,
        req.user.userId,
        req.user.role,
        req.body
      );

      return ResponseUtil.success(
        res,
        restaurant,
        'Restaurant updated successfully'
      );
    } catch (error) {
      console.error('Update restaurant error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to update restaurant';
      return ResponseUtil.error(res, message);
    }
  }

  // Delete restaurant (Owner of restaurant or Admin)
  static async deleteRestaurant(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      await RestaurantService.deleteRestaurant(
        restaurantId,
        req.user.userId,
        req.user.role
      );

      return ResponseUtil.success(res, null, 'Restaurant deleted successfully');
    } catch (error) {
      console.error('Delete restaurant error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to delete restaurant';
      return ResponseUtil.error(res, message);
    }
  }

  // User favorites
  static async addToFavorites(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      const favorite = await RestaurantService.addToFavorites(
        req.user.userId,
        restaurantId
      );

      return ResponseUtil.created(
        res,
        favorite,
        'Restaurant added to favorites'
      );
    } catch (error) {
      console.error('Add to favorites error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to add to favorites';
      return ResponseUtil.error(res, message);
    }
  }

  static async removeFromFavorites(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      await RestaurantService.removeFromFavorites(
        req.user.userId,
        restaurantId
      );

      return ResponseUtil.success(
        res,
        null,
        'Restaurant removed from favorites'
      );
    } catch (error) {
      console.error('Remove from favorites error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to remove from favorites';
      return ResponseUtil.error(res, message);
    }
  }

  // Get user's favorite restaurants
  static async getFavorites(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);

      const result = await RestaurantService.getUserFavorites(
        req.user.userId,
        page,
        limit
      );
      return ResponseUtil.success(
        res,
        result,
        'Favorites retrieved successfully'
      );
    } catch (error) {
      console.error('Get favorites error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to get favorites';
      return ResponseUtil.error(res, message);
    }
  }

  // Rating routes
  static async addRating(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      const rating = await RestaurantService.addRating(
        req.user.userId,
        restaurantId,
        req.body
      );

      return ResponseUtil.created(res, rating, 'Rating added successfully');
    } catch (error) {
      console.error('Add rating error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to add rating';
      return ResponseUtil.error(res, message);
    }
  }

  static async updateRating(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      const rating = await RestaurantService.updateRating(
        req.user.userId,
        restaurantId,
        req.body
      );

      return ResponseUtil.success(res, rating, 'Rating updated successfully');
    } catch (error) {
      console.error('Update rating error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to update rating';
      return ResponseUtil.error(res, message);
    }
  }

  static async deleteRating(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.userId) {
        return ResponseUtil.unauthorized(res, 'User authentication required');
      }

      const restaurantId = req.params.id;
      await RestaurantService.deleteRating(req.user.userId, restaurantId);

      return ResponseUtil.success(res, null, 'Rating deleted successfully');
    } catch (error) {
      console.error('Delete rating error:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to delete rating';
      return ResponseUtil.error(res, message);
    }
  }

  // Get restaurant ratings
  static async getRestaurantRatings(req: AuthenticatedRequest, res: Response) {
    try {
      const restaurantId = req.params.id;
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);

      const result = await RestaurantService.getRestaurantRatings(
        restaurantId,
        page,
        limit
      );
      return ResponseUtil.success(
        res,
        result,
        'Restaurant ratings retrieved successfully'
      );
    } catch (error) {
      console.error('Get restaurant ratings error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to get restaurant ratings';
      return ResponseUtil.error(res, message);
    }
  }
}
