import { z } from 'zod';

import { UserRole } from '../generated/prisma/index.js';

const userRoleValues = Object.values(UserRole) as [string, ...string[]];

// Auth Schemas
export const registerSchema = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .optional(),
  role: z.enum(userRoleValues).optional().default(UserRole.USER),
});

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

// Password Schemas
export const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, { message: 'Reset token is required' }),
  newPassword: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, { message: 'Current password is required' }),
  newPassword: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),
});

// User Schemas
export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .optional(),
    email: z.string().email({ message: 'Invalid email format' }).optional(),
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const locationSchema = z.object({
  latitude: z
    .number()
    .min(-90, { message: 'Latitude must be between -90 and 90' })
    .max(90, { message: 'Latitude must be between -90 and 90' }),
  longitude: z
    .number()
    .min(-180, { message: 'Longitude must be between -180 and 180' })
    .max(180, { message: 'Longitude must be between -180 and 180' }),
});

// Admin Schemas
export const createUserSchema = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .optional(),
  role: z.enum(userRoleValues).default('USER'),
});

export const updateUserByAdminSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .optional(),
    email: z.string().email({ message: 'Invalid email format' }).optional(),
    role: z.enum(userRoleValues).optional(),
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

// Query validation for pagination
export const paginationQuerySchema = z.object({
  page: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '1'), 10);
      return isNaN(parsed) ? 1 : parsed;
    })
    .refine(val => val > 0, { message: 'Page must be greater than 0' })
    .default(1),
  limit: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '10'), 10);
      return isNaN(parsed) ? 10 : parsed;
    })
    .refine(val => val > 0 && val <= 100, {
      message: 'Limit must be between 1 and 100',
    })
    .default(10),
});

// Separate schema for body validation
export const paginationSchema = z.object({
  page: z
    .number()
    .int()
    .positive({ message: 'Page must be greater than 0' })
    .optional()
    .default(1),
  limit: z
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .optional()
    .default(10),
});

// Search Schema
export const searchSchema = z.object({
  query: z
    .string()
    .min(2, { message: 'Search query must be at least 2 characters' })
    .max(100, { message: 'Search query must be less than 100 characters' }),
  page: z
    .string()
    .optional()
    .default('1')
    .transform(val => Number.parseInt(val, 10))
    .refine(val => val > 0, { message: 'Page must be greater than 0' }),
  limit: z
    .string()
    .optional()
    .default('10')
    .transform(val => Number.parseInt(val, 10))
    .refine(val => val > 0 && val <= 100, {
      message: 'Limit must be between 1 and 100',
    }),
});

// ID Parameter Schema - for route parameters
export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, { message: 'ID must be a number' })
    .transform(val => Number.parseInt(val, 10))
    .refine(val => val > 0, { message: 'ID must be a positive number' }),
});

// Delete Account Schema
export const deleteAccountSchema = z.object({
  password: z
    .string()
    .min(1, { message: 'Password is required for account deletion' }),
});

// Email Verification Schema
export const resendVerificationSchema = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
});

// Restaurant Schemas
export const createRestaurantSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Restaurant name must be at least 2 characters' })
    .max(100, { message: 'Restaurant name must be less than 100 characters' })
    .trim(),
  cuisine: z
    .string()
    .min(2, { message: 'Cuisine type must be at least 2 characters' })
    .max(50, { message: 'Cuisine type must be less than 50 characters' })
    .trim(),
});

export const updateRestaurantSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Restaurant name must be at least 2 characters' })
      .max(100, { message: 'Restaurant name must be less than 100 characters' })
      .trim()
      .optional(),
    cuisine: z
      .string()
      .min(2, { message: 'Cuisine type must be at least 2 characters' })
      .max(50, { message: 'Cuisine type must be less than 50 characters' })
      .trim()
      .optional(),
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

// Rating Schemas
export const createRatingSchema = z.object({
  rating: z
    .number()
    .int({ message: 'Rating must be a whole number' })
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating must be at most 5' }),
  comment: z
    .string()
    .max(500, { message: 'Comment must be less than 500 characters' })
    .trim()
    .optional(),
});

export const updateRatingSchema = z.object({
  rating: z
    .number()
    .int({ message: 'Rating must be a whole number' })
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating must be at most 5' }),
  comment: z
    .string()
    .max(500, { message: 'Comment must be less than 500 characters' })
    .trim()
    .optional(),
});

// Search and Filter Schemas
export const restaurantSearchQuerySchema = z.object({
  page: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '1'), 10);
      return isNaN(parsed) ? 1 : parsed;
    })
    .refine(val => val > 0, { message: 'Page must be greater than 0' })
    .default(1),
  limit: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '10'), 10);
      return isNaN(parsed) ? 10 : parsed;
    })
    .refine(val => val > 0 && val <= 50, {
      message: 'Limit must be between 1 and 50',
    })
    .default(10),
  search: z
    .string()
    .min(1, { message: 'Search query must not be empty' })
    .max(100, { message: 'Search query must be less than 100 characters' })
    .trim()
    .optional(),
  cuisine: z
    .string()
    .min(1, { message: 'Cuisine filter must not be empty' })
    .max(50, { message: 'Cuisine filter must be less than 50 characters' })
    .trim()
    .optional(),
});

// Restaurant-specific pagination (with smaller limit for performance)
export const restaurantPaginationQuerySchema = z.object({
  page: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '1'), 10);
      return isNaN(parsed) ? 1 : parsed;
    })
    .refine(val => val > 0, { message: 'Page must be greater than 0' })
    .default(1),
  limit: z
    .union([z.string(), z.number()])
    .optional()
    .transform(val => {
      const parsed = Number.parseInt(String(val ?? '10'), 10);
      return isNaN(parsed) ? 10 : parsed;
    })
    .refine(val => val > 0 && val <= 50, {
      message: 'Limit must be between 1 and 50',
    })
    .default(10),
});
