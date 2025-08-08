import { Request } from 'express';
import { JWTPayload } from './auth.types.ts';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T | undefined;
  message?: string | undefined;
  error?: string | undefined;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface ApiError extends Error {
  statusCode?: number;
}
