import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/productService';
import { createProductSchema, updateProductSchema } from '../validators/productValidator';
import { ZodError } from 'zod';

export class ProductController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('📦 Fetching products with query:', req.query);
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string || '';
      const sortBy = req.query.sortBy as string || 'createdAt';
      const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

      console.log('📊 Pagination:', { page, limit, search, sortBy, sortOrder });

      const result = await productService.findAll({
        page,
        limit,
        search,
        sortBy,
        sortOrder
      });
      
      res.json({
        status: 'success',
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('❌ Error in getAll products:', error);
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.findById(Number(req.params.id));
      res.json({
        status: 'success',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('📦 Creating product with data:', req.body);
      
      // Validate manually
      try {
        createProductSchema.parse(req.body);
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
          return; // Add return here
        }
        throw error;
      }
      
      const product = await productService.create(req.body);
      res.status(201).json({
        status: 'success',
        data: product
      });
    } catch (error) {
      console.error('❌ Error creating product:', error);
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('📦 Updating product:', req.params.id, req.body);
      
      // Validate manually
      try {
        updateProductSchema.parse(req.body);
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
          return; // Add return here
        }
        throw error;
      }
      
      const product = await productService.update(Number(req.params.id), req.body);
      res.json({
        status: 'success',
        data: product
      });
    } catch (error) {
      console.error('❌ Error updating product:', error);
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await productService.delete(Number(req.params.id));
      res.json({
        status: 'success',
        message: 'Product deleted successfully'
      });
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      next(error);
    }
  }
}