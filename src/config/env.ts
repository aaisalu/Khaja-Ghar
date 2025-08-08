import { z } from 'zod';
import dotenv from 'dotenv';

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
});

const envVars = envSchema.parse(process.env);

export const config = {
  env: envVars.NODE_ENV,
  port: parseInt(envVars.PORT, 10),
  database: {
    url: envVars.DATABASE_URL,
    directUrl: envVars.DIRECT_URL,
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    expiresIn: envVars.JWT_EXPIRES_IN,
  },
  argon: {
    memoryCost: parseInt(envVars.ARGON_MEMORY_COST, 10),
    timeCost: parseInt(envVars.ARGON_TIME_COST, 10),
    parallelism: parseInt(envVars.ARGON_PARALLELISM, 10),
  },
} as const;
