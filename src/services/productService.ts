import { Product } from '@prisma/client';
import { productRepository } from '../repositories/productRepository';
import { AppError } from '../utils/AppError';
import { PaginationQuery, PaginatedResult } from '../interfaces/pagination';

export class ProductService {
  async findAll(pagination: PaginationQuery): Promise<PaginatedResult<Product>> {
    try {
      console.log('📊 ProductService.findAll called with:', pagination);
      const result = await productRepository.findAll(pagination);
      console.log('✅ ProductService.findAll success:', result.data.length);
      return result;
    } catch (error) {
      console.error('❌ ProductService.findAll error:', error);
      throw new AppError('Failed to fetch products: ' + (error as Error).message, 500);
    }
  }

  async findById(id: number): Promise<Product> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async create(data: any): Promise<Product> {
    const existingProduct = await productRepository.findBySku(data.sku);
    if (existingProduct) {
      throw new AppError('Product with this SKU already exists', 409);
    }
    return productRepository.create(data);
  }

  async update(id: number, data: any): Promise<Product> {
    await this.findById(id);
    
    if (data.sku) {
      const existingProduct = await productRepository.findBySku(data.sku);
      if (existingProduct && existingProduct.id !== id) {
        throw new AppError('Product with this SKU already exists', 409);
      }
    }
    
    return productRepository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    await this.findById(id);
    await productRepository.delete(id);
  }
}

export const productService = new ProductService();