import { z } from 'zod';
import { UserRole } from '../generated/prisma/index.js';

export const registerSchema = z.object({
  email: z.email({ message: 'Invalid email format' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  name: z.string().optional(),
  role: z.enum(Object.values(UserRole) as [string, ...string[]]).optional(),
});

export const loginSchema = z.object({
  email: z.email({ message: 'Invalid email format' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const updateUserSchema = z
  .object({
    name: z.string().optional(),
    email: z.email().optional(),
  })
  .strict();

export const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
