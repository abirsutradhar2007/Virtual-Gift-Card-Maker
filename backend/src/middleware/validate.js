import { ZodError } from 'zod';
import ApiError from '../utils/ApiError.js';

export function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(new ApiError(400, 'VALIDATION_ERROR', 'The request body is invalid.'));
      }

      return next(error);
    }
  };
}
