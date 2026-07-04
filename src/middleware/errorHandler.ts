import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Log the full error with stack trace
  console.error('❌ ERROR HANDLER CAUGHT:', err);
  console.error('❌ Error stack:', err.stack);
  logger.error({ err }, 'Unhandled error');

  // Zod Validation Error
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation error',
      errors: err.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }))
    });
  }

  // Prisma Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    console.error('❌ Prisma Error Code:', err.code);
    console.error('❌ Prisma Error Meta:', err.meta);
    
    switch (err.code) {
      case 'P2002':
        return res.status(409).json({
          status: 'error',
          message: 'Duplicate entry',
          field: err.meta?.target
        });
      case 'P2025':
        return res.status(404).json({
          status: 'error',
          message: 'Record not found'
        });
      default:
        return res.status(500).json({
          status: 'error',
          message: 'Database error: ' + err.message
        });
    }
  }

  // Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    console.error('❌ Prisma Validation Error:', err.message);
    return res.status(400).json({
      status: 'error',
      message: 'Database validation error: ' + err.message
    });
  }

  // Custom App Error
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message
    });
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token expired'
    });
  }

  // Default Error with details
  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};