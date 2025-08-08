import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ResponseUtil } from '../utils/response.ts';

export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(
          err => `${err.path.join('.')}: ${err.message}`
        );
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
