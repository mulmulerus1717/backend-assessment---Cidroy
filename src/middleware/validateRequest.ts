import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

export const validateRequest = (
  schema: AnyZodObject,
  source: 'body' | 'query' | 'params' = 'body'
) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      // For query parameters, we need to validate and then attach to req.query
      if (source === 'query') {
        const validatedData = await schema.parseAsync(req.query);
        // Merge validated data back into query (don't reassign)
        Object.assign(req.query, validatedData);
      } else {
        const data = req[source];
        const validatedData = await schema.parseAsync(data);
        // For body and params, we can assign directly
        (req as any)[source] = validatedData;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }));
        next(new AppError('Validation failed: ' + JSON.stringify(errors), 400));
      } else {
        next(error);
      }
    }
  };
};