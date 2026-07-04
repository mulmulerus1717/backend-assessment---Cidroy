import { z } from 'zod';

export const createOrderSchema = z.object({
  customerId: z.number().int().positive('Customer ID is required'),
  userId: z.number().int().positive().optional(), // Make userId optional
  items: z.array(
    z.object({
      productId: z.number().int().positive('Product ID is required'),
      quantity: z.number().int().min(1, 'Quantity must be at least 1')
    })
  ).min(1, 'At least one item is required')
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
});