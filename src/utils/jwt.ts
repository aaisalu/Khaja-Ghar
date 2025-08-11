import jwt from 'jsonwebtoken';

import { config } from '../config/env.js';

import type { JWTPayload } from '../types/auth.types.js';

export const generateToken = (
  payload: Omit<JWTPayload, 'iat' | 'exp'>
): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};
export const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, config.jwt.secret) as JWTPayload;
  } catch {
    throw new Error('Invalid token');
  }
};
