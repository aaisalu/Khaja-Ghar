// Updated validation.ts middleware
import { z } from 'zod';

import { ResponseUtil } from '../utils/response.ts';

import type { Request, Response, NextFunction } from 'express';

// Validate request body
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(issue => {
          const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
          return `${path}: ${issue.message}`;
        });
        return ResponseUtil.error(
          res,
          'Validation failed',
          400,
          errorMessages.join(', ')
        );
      }
      return ResponseUtil.error(res, 'Invalid request data', 400);
    }
  };
};

// Validate request parameters
export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedParams = schema.parse(req.params);
      // Replace req.params with validated and transformed params
      req.params = validatedParams;
      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(issue => {
          const path = issue.path.length > 0 ? issue.path.join('.') : 'param';
          return `${path}: ${issue.message}`;
        });
        return ResponseUtil.error(
          res,
          'Invalid parameter',
          400,
          errorMessages.join(', ')
        );
      }
      return ResponseUtil.error(res, 'Invalid parameter format', 400);
    }
  };
};

// Validate query parameters
export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedQuery = schema.parse(req.query);

      // Instead of replacing the object, mutate it
      Object.keys(req.query).forEach(key => delete req.query[key]);
      Object.assign(req.query, validatedQuery);

      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(issue => {
          const path = issue.path.length > 0 ? issue.path.join('.') : 'query';
          return `${path}: ${issue.message}`;
        });
        return ResponseUtil.error(
          res,
          'Invalid query parameter',
          400,
          errorMessages.join(', ')
        );
      }
      return ResponseUtil.error(res, 'Invalid query format', 400);
    }
  };
};
