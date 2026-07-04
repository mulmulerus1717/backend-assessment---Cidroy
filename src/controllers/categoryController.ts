import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/categoryService';
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator';
import { AppError } from '../utils/AppError';

export class CategoryController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.findAll();
      res.json({
        status: 'success',
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.findById(Number(req.params.id));
      res.json({
        status: 'success',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createCategorySchema.parse(req.body);
      const category = await categoryService.create(validatedData);
      res.status(201).json({
        status: 'success',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = updateCategorySchema.parse(req.body);
      const category = await categoryService.update(Number(req.params.id), validatedData);
      res.json({
        status: 'success',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await categoryService.delete(Number(req.params.id));
      res.json({
        status: 'success',
        message: 'Category deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}