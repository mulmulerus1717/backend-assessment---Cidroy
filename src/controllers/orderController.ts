import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/orderService';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/orderValidator';
import { ZodError } from 'zod';
import { AuthRequest } from '../middleware/auth';

export class OrderController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as string;
      
      const result = await orderService.findAll({ page, limit, status });
      
      res.json({
        status: 'success',
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.findById(Number(req.params.id));
      res.json({
        status: 'success',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate the request body
      const validationResult = createOrderSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        res.status(400).json({
          status: 'error',
          message: 'Validation error',
          errors: validationResult.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        });
        return;
      }
      
      // Get userId from authenticated user or from request body
      const userId = req.user?.id || validationResult.data.userId;
      
      if (!userId) {
        res.status(400).json({
          status: 'error',
          message: 'User ID is required. Please login first.'
        });
        return;
      }
      
      const orderData = {
        ...validationResult.data,
        userId
      };
      
      const order = await orderService.create(orderData);
      res.status(201).json({
        status: 'success',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate manually
      try {
        updateOrderStatusSchema.parse(req.body);
      } catch (error) {
        if (error instanceof ZodError) {
          res.status(400).json({
            status: 'error',
            message: 'Validation error',
            errors: error.errors.map(e => ({
              field: e.path.join('.'),
              message: e.message
            }))
          });
          return;
        }
        throw error;
      }
      
      const order = await orderService.updateStatus(
        Number(req.params.id),
        req.body.status
      );
      
      res.json({
        status: 'success',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }
}