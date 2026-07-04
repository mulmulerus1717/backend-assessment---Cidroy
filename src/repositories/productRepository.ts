import { Prisma, Product } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { PaginationQuery, PaginatedResult } from '../interfaces/pagination';

export class ProductRepository {
  async findAll(pagination: PaginationQuery): Promise<PaginatedResult<Product>> {
    try {
      const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const skip = (page - 1) * limit;

      console.log('🔍 ProductRepository.findAll:', { page, limit, search, sortBy, sortOrder });

      const where: Prisma.ProductWhereInput = {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search } },
            { sku: { contains: search } },
            { description: { contains: search } }
          ]
        })
      };

      console.log('🔍 Where clause:', JSON.stringify(where, null, 2));

      const [data, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            category: true
          }
        }),
        prisma.product.count({ where })
      ]);

      console.log('✅ Found products:', data.length, 'Total:', total);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('❌ Repository error:', error);
      throw error;
    }
  }

  async findById(id: number): Promise<Product | null> {
    return prisma.product.findUnique({
      where: { id, deletedAt: null },
      include: {
        category: true,
        reviews: {
          select: {
            rating: true,
            comment: true,
            customer: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });
  }

  async findBySku(sku: string): Promise<Product | null> {
    return prisma.product.findFirst({
      where: { sku, deletedAt: null }
    });
  }

  async create(data: any): Promise<Product> {
    return prisma.product.create({
      data,
      include: {
        category: true
      }
    });
  }

  async update(id: number, data: any): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data,
      include: {
        category: true
      }
    });
  }

  async delete(id: number): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }
}

export const productRepository = new ProductRepository();