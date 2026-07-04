import { Order, OrderStatus } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';

export class OrderService {
  async findAll({ page = 1, limit = 10, status }: { page: number; limit: number; status?: string }) {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    if (status) {
      where.status = status;
    }
    
    const [data, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  price: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.order.count({ where })
    ]);
    
    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async findById(id: number) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                price: true
              }
            }
          }
        }
      }
    });
    
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    
    return order;
  }

  async create(data: any) {
    const { customerId, userId, items } = data;
    
    // Check if customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: customerId, deletedAt: null }
    });
    
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId, isActive: true }
    });
    
    if (!user) {
      throw new AppError('User not found', 404);
    }
    
    // Calculate total amount
    let totalAmount = 0;
    const orderItems = [];
    
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId, deletedAt: null }
      });
      
      if (!product) {
        throw new AppError(`Product ${item.productId} not found`, 404);
      }
      
      if (product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for product: ${product.name}`, 400);
      }
      
      const price = Number(product.price);
      const total = price * item.quantity;
      totalAmount += total;
      
      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: price,
        total: total
      });
      
      // Update product stock
      await prisma.product.update({
        where: { id: product.id },
        data: { stock: product.stock - item.quantity }
      });
    }
    
    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        userId,
        totalAmount,
        items: {
          create: orderItems
        }
      },
      include: {
        customer: true,
        user: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
    
    return order;
  }

  async updateStatus(id: number, status: OrderStatus) {
    // Check if order exists
    await this.findById(id);
    
    return prisma.order.update({
      where: { id },
      data: { status },
      include: {
        customer: true,
        user: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }
}

export const orderService = new OrderService();