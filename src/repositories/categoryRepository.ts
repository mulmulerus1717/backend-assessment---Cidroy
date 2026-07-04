import { Prisma, Category } from '@prisma/client';
import { prisma } from '../utils/prisma';

export class CategoryRepository {
  async findAll(): Promise<Category[]> {
    return prisma.category.findMany({
      where: { deletedAt: null },
      include: {
        products: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true,
            price: true,
            stock: true
          }
        },
        children: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });
  }

  async findById(id: number): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { id, deletedAt: null },
      include: {
        products: {
          where: { deletedAt: null }
        },
        parent: true,
        children: {
          where: { deletedAt: null }
        }
      }
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return prisma.category.findFirst({
      where: { name, deletedAt: null }
    });
  }

  async create(data: Prisma.CategoryCreateInput): Promise<Category> {
    return prisma.category.create({
      data,
      include: {
        products: true,
        children: true
      }
    });
  }

  async update(id: number, data: Prisma.CategoryUpdateInput): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data,
      include: {
        products: true,
        children: true
      }
    });
  }

  async delete(id: number): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }

  async hasProducts(id: number): Promise<boolean> {
    const count = await prisma.product.count({
      where: { 
        categoryId: id,
        deletedAt: null
      }
    });
    return count > 0;
  }
}

export const categoryRepository = new CategoryRepository();