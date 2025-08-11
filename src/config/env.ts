import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string(),
  DIRECT_URL: z.string(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  ARGON_MEMORY_COST: z.string().default('65536'),
  ARGON_TIME_COST: z.string().default('4'),
  ARGON_PARALLELISM: z.string().default('1'),
  SMTP_HOST: z.string(),
  SMTP_PORT: z.string(),
  SMTP_USER: z.string(),
  SMTP_PASS: z.string(),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  FROM_EMAIL: z.string().default('noreply@restaurant-app.com'),
});

const envVars = envSchema.parse(process.env);

export const config = {
  env: envVars.NODE_ENV,
  port: Number.parseInt(envVars.PORT, 10),
  database: {
    url: envVars.DATABASE_URL,
    directUrl: envVars.DIRECT_URL,
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    expiresIn: envVars.JWT_EXPIRES_IN,
  },
  argon: {
    memoryCost: Number.parseInt(envVars.ARGON_MEMORY_COST, 10),
    timeCost: Number.parseInt(envVars.ARGON_TIME_COST, 10),
    parallelism: Number.parseInt(envVars.ARGON_PARALLELISM, 10),
  },
  email: {
    host: envVars.SMTP_HOST,
    port: Number.parseInt(envVars.SMTP_PORT, 10),
    user: envVars.SMTP_USER,
    pass: envVars.SMTP_PASS,
    frontendUrl: envVars.FRONTEND_URL,
    fromEmail: envVars.FROM_EMAIL,
  },
} as const;
