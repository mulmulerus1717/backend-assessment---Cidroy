import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().optional(),
  sku: z.string().min(1, 'SKU is required').max(50),
  price: z.number().positive('Price must be positive').min(0),
  stock: z.number().int().min(0, 'Stock must be at least 0').default(0),
  minStock: z.number().int().min(0, 'Minimum stock must be at least 0').default(5),
  categoryId: z.number().int().positive('Category ID is required')
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  search: z.string().optional(),
  sortBy: z.enum(['name', 'price', 'stock', 'createdAt', 'updatedAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
});