import { Category } from '@prisma/client';
import { categoryRepository } from '../repositories/categoryRepository';
import { AppError } from '../utils/AppError';

export class CategoryService {
  async findAll(): Promise<Category[]> {
    return categoryRepository.findAll();
  }

  async findById(id: number): Promise<Category> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async create(data: any): Promise<Category> {
    const existingCategory = await categoryRepository.findByName(data.name);
    if (existingCategory) {
      throw new AppError('Category with this name already exists', 409);
    }
    return categoryRepository.create(data);
  }

  async update(id: number, data: any): Promise<Category> {
    await this.findById(id);
    
    if (data.name) {
      const existingCategory = await categoryRepository.findByName(data.name);
      if (existingCategory && existingCategory.id !== id) {
        throw new AppError('Category with this name already exists', 409);
      }
    }
    
    return categoryRepository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    await this.findById(id);
    
    // Check if category has products
    const hasProducts = await categoryRepository.hasProducts(id);
    if (hasProducts) {
      throw new AppError('Cannot delete category with existing products', 400);
    }
    
    await categoryRepository.delete(id);
  }
}

export const categoryService = new CategoryService();