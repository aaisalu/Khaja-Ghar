import type { JWTPayload } from './auth.types.ts';
import type { Request } from 'express';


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
