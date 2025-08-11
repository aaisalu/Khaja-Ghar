
import { ResponseUtil } from '../utils/response.ts';

import type { ApiError } from '../types/api.types.ts';
import type { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal Server Error' : err.message;

  return ResponseUtil.error(res, message, statusCode);
};

export const notFound = (req: Request, res: Response) => {
  return ResponseUtil.notFound(res, `Route ${req.path} not found`);
};
