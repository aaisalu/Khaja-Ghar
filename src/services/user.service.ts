import { prisma } from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/argon.ts';
import { UserRole } from '../generated/prisma/index.js';

interface UpdateUserData {
  name?: string;
  email?: string;
  role?: UserRole;
}

interface LocationData {
  latitude: number;
  longitude: number;
}

interface CreateUserData {
  email: string;
  password: string;
  name?: string;
  role?: UserRole;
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
      data: {
        ...data,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isActive: true,
        emailVerified: true,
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
          updatedAt: new Date(),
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
        updatedAt: true,
        lastLogin: true,
        isActive: true,
        emailVerified: true,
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

  // NEW: Get All Users (Admin)
  static async getAllUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true,
          isActive: true,
          emailVerified: true,
          _count: {
            select: {
              favorites: true,
              ratings: true,
              restaurants: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count(),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: skip + limit < total,
        hasPrevious: page > 1,
      },
    };
  }

  // NEW: Get User by ID (Admin)
  static async getUserById(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
        isActive: true,
        emailVerified: true,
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

    return user;
  }

  // NEW: Create User (Admin)
  static async createUser(data: CreateUserData) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || 'USER',
        isActive: true,
        emailVerified: true, // Admin-created users are pre-verified
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        isActive: true,
        emailVerified: true,
      },
    });

    return user;
  }

  // NEW: Update User (Admin)
  static async updateUser(userId: number, data: UpdateUserData) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Check if email is being updated and if it's already taken
    if (data.email) {
      const emailTaken = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: userId },
        },
      });
      if (emailTaken) {
        throw new Error('Email is already taken');
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        isActive: true,
        emailVerified: true,
      },
    });

    return user;
  }

  // NEW: Delete User (Admin)
  static async deleteUser(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Delete user and related data (cascading deletes should handle this)
    await prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User deleted successfully' };
  }

  // NEW: Toggle User Status (Admin)
  static async toggleUserStatus(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isActive: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: !user.isActive,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  // NEW: Delete Own Account
  static async deleteOwnAccount(userId: number, password: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Delete user account
    await prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'Account deleted successfully' };
  }

  // NEW: Search Users (Admin)
  static async searchUsers(query: string, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
          ],
        },
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          isActive: true,
          emailVerified: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
          ],
        },
      }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: skip + limit < total,
        hasPrevious: page > 1,
      },
    };
  }

  // NEW: Get User Statistics (Admin)
  static async getUserStatistics() {
    const [
      totalUsers,
      activeUsers,
      verifiedUsers,
      adminUsers,
      ownerUsers,
      regularUsers,
      recentSignups,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { emailVerified: true } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.user.count({ where: { role: 'OWNER' } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      verifiedUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      usersByRole: {
        admin: adminUsers,
        restaurantOwner: ownerUsers,
        regular: regularUsers,
      },
      recentSignups,
    };
  }
}
