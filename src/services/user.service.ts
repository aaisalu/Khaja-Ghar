import { prisma } from '../config/database.js';

interface UpdateUserData {
  name?: string;
  email?: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
}

export class UserService {
  static async updateProfile(userId: number, data: UpdateUserData) {
    // Check if email is being updated and if it's already taken
    if (data.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: userId },
        },
      });

      if (existingUser) {
        throw new Error('Email is already taken');
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        location: true,
      },
    });

    return user;
  }

  static async updateLocation(userId: number, locationData: LocationData) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { location: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    let location;

    if (user.location) {
      // Update existing location
      location = await prisma.location.update({
        where: { userId },
        data: {
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        },
      });
    } else {
      // Create new location
      location = await prisma.location.create({
        data: {
          userId,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        },
      });
    }

    return location;
  }

  static async getUserWithStats(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        location: true,
        favorites: {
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
        },
        ratings: {
          include: {
            restaurant: {
              select: {
                id: true,
                name: true,
                cuisine: true,
              },
            },
          },
        },
        restaurants: {
          select: {
            id: true,
            name: true,
            cuisine: true,
            rating: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      ...user,
      stats: {
        favoriteRestaurants: user.favorites.length,
        ratingsGiven: user.ratings.length,
        restaurantsOwned: user.restaurants.length,
      },
    };
  }
}
