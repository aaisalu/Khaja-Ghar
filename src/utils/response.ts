import type { ApiResponse } from '../types/api.types.ts';
import type { Response } from 'express';


export class ResponseUtil {
  static success<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode = 200
  ) {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };
    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    message: string,
    statusCode = 400,
    error?: string
  ) {
    const response: ApiResponse = {
      success: false,
      message,
      error,
    };
    return res.status(statusCode).json(response);
  }

  static created<T>(
    res: Response,
    data: T,
    message = 'Resource created successfully'
  ) {
    return this.success(res, data, message, 201);
  }

  static notFound(res: Response, message = 'Resource not found') {
    return this.error(res, message, 404);
  }

  static unauthorized(res: Response, message = 'Unauthorized access') {
    return this.error(res, message, 401);
  }

  static forbidden(res: Response, message = 'Access forbidden') {
    return this.error(res, message, 403);
  }

  static internal(res: Response, message = 'Internal server error') {
    return this.error(res, message, 500);
  }
}
