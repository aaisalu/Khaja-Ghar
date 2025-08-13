import { prisma } from '../config/database.js';

import type { UserRole } from '../generated/prisma/index.js';

interface CreateRestaurantData {
  name: string;
  cuisine: string;
}

interface UpdateRestaurantData {
  name?: string;
  cuisine?: string;
}

interface RatingData {
  rating: number;
  comment?: string;
}

interface SearchFilters {
  page: number;
  limit: number;
  search?: string;
  cuisine?: string;
}

export class RestaurantService {
  // Get all restaurants with filtering and pagination
  static async getAllRestaurants(filters: SearchFilters) {
    const { page, limit, search, cuisine } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (cuisine) {
      where.cuisine = {
        contains: cuisine,
        mode: 'insensitive',
      };
    }

    const [restaurants, total] = await Promise.all([
      prisma.restaurant.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          ratings: {
            select: {
              rating: true,
              comment: true,
              createdAt: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
            take: 5, // Only show latest 5 ratings
          },
          _count: {
            select: {
              favorites: true,
              ratings: true,
            },
          },
        },
        orderBy: [{ rating: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.restaurant.count({ where }),
    ]);

    return {
      restaurants,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get restaurant by ID with full details
  static async getRestaurantById(restaurantId: number) {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        ratings: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            favorites: true,
            ratings: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    return restaurant;
  }

  // Create new restaurant
  static async createRestaurant(ownerId: number, data: CreateRestaurantData) {
    // Check if restaurant with same name already exists for this owner
    const existingRestaurant = await prisma.restaurant.findFirst({
      where: {
        name: data.name,
        ownerId,
      },
    });

    if (existingRestaurant) {
      throw new Error('Restaurant with this name already exists');
    }

    return await prisma.restaurant.create({
      data: {
        ...data,
        ownerId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Get restaurants by owner
  static async getRestaurantsByOwner(
    ownerId: number,
    page: number,
    limit: number
  ) {
    const skip = (page - 1) * limit;

    const [restaurants, total] = await Promise.all([
      prisma.restaurant.findMany({
        where: { ownerId },
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              favorites: true,
              ratings: true,
            },
          },
          ratings: {
            select: {
              rating: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.restaurant.count({ where: { ownerId } }),
    ]);

    // Calculate average rating for each restaurant
    const restaurantsWithStats = restaurants.map(restaurant => ({
      ...restaurant,
      averageRating:
        restaurant.ratings.length > 0
          ? restaurant.ratings.reduce((sum, r) => sum + r.rating, 0) /
            restaurant.ratings.length
          : 0,
      ratings: undefined, // Remove ratings from response to keep it clean
    }));

    return {
      restaurants: restaurantsWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Update restaurant
  static async updateRestaurant(
    restaurantId: number,
    userId: number,
    userRole: UserRole,
    data: UpdateRestaurantData
  ) {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Check permissions - only owner or admin can update
    if (restaurant.ownerId !== userId && userRole !== 'ADMIN') {
      throw new Error('Insufficient permissions to update this restaurant');
    }

    // Check for name conflicts if name is being updated
    if (data.name && data.name !== restaurant.name) {
      const existingRestaurant = await prisma.restaurant.findFirst({
        where: {
          name: data.name,
          ownerId: restaurant.ownerId,
          id: { not: restaurantId },
        },
      });

      if (existingRestaurant) {
        throw new Error('Restaurant with this name already exists');
      }
    }

    return await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            favorites: true,
            ratings: true,
          },
        },
      },
    });
  }

  // Delete restaurant
  static async deleteRestaurant(
    restaurantId: number,
    userId: number,
    userRole: UserRole
  ) {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Check permissions - only owner or admin can delete
    if (restaurant.ownerId !== userId && userRole !== 'ADMIN') {
      throw new Error('Insufficient permissions to delete this restaurant');
    }

    await prisma.restaurant.delete({
      where: { id: restaurantId },
    });
  }

  // Add to favorites
  static async addToFavorites(userId: number, restaurantId: number) {
    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    if (existingFavorite) {
      throw new Error('Restaurant already in favorites');
    }

    return await prisma.favorite.create({
      data: {
        userId,
        restaurantId,
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            cuisine: true,
            rating: true,
          },
        },
      },
    });
  }

  // Remove from favorites
  static async removeFromFavorites(userId: number, restaurantId: number) {
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    if (!favorite) {
      throw new Error('Restaurant not in favorites');
    }

    await prisma.favorite.delete({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });
  }

  // Get user's favorite restaurants
  static async getUserFavorites(userId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      prisma.favorite.findMany({
        where: { userId },
        skip,
        take: limit,
        include: {
          restaurant: {
            include: {
              owner: {
                select: {
                  id: true,
                  name: true,
                },
              },
              _count: {
                select: {
                  favorites: true,
                  ratings: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.favorite.count({ where: { userId } }),
    ]);

    return {
      favorites: favorites.map(fav => fav.restaurant),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Add or update rating
  static async addRating(
    userId: number,
    restaurantId: number,
    data: RatingData
  ) {
    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Check if user already rated this restaurant
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    if (existingRating) {
      throw new Error(
        'You have already rated this restaurant. Use update rating instead.'
      );
    }

    // Create the rating
    const rating = await prisma.rating.create({
      data: {
        userId,
        restaurantId,
        rating: data.rating,
        comment: data.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Update restaurant's average rating
    await this.updateRestaurantAverageRating(restaurantId);

    return rating;
  }

  // Update existing rating
  static async updateRating(
    userId: number,
    restaurantId: number,
    data: RatingData
  ) {
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    if (!existingRating) {
      throw new Error('Rating not found');
    }

    const rating = await prisma.rating.update({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
      data: {
        rating: data.rating,
        comment: data.comment,
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Update restaurant's average rating
    await this.updateRestaurantAverageRating(restaurantId);

    return rating;
  }

  // Delete rating
  static async deleteRating(userId: number, restaurantId: number) {
    const rating = await prisma.rating.findUnique({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    if (!rating) {
      throw new Error('Rating not found');
    }

    await prisma.rating.delete({
      where: {
        userId_restaurantId: {
          userId,
          restaurantId,
        },
      },
    });

    // Update restaurant's average rating
    await this.updateRestaurantAverageRating(restaurantId);
  }

  // Get restaurant ratings with pagination
  static async getRestaurantRatings(
    restaurantId: number,
    page: number,
    limit: number
  ) {
    const skip = (page - 1) * limit;

    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    const [ratings, total] = await Promise.all([
      prisma.rating.findMany({
        where: { restaurantId },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.rating.count({ where: { restaurantId } }),
    ]);

    const averageRating = await prisma.rating.aggregate({
      where: { restaurantId },
      _avg: {
        rating: true,
      },
    });

    return {
      ratings,
      averageRating: averageRating._avg.rating || 0,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Helper method to update restaurant's average rating
  private static async updateRestaurantAverageRating(restaurantId: number) {
    const averageResult = await prisma.rating.aggregate({
      where: { restaurantId },
      _avg: {
        rating: true,
      },
    });

    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        rating: averageResult._avg.rating || null,
      },
    });
  }
}
