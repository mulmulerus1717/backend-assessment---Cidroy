import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';

export class CustomerController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customers = await prisma.customer.findMany({
        where: { deletedAt: null },
        include: {
          orders: {
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              status: true,
              createdAt: true
            }
          }
        }
      });
      
      res.json({
        status: 'success',
        data: customers
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: Number(req.params.id), deletedAt: null },
        include: {
          orders: {
            include: {
              items: true
            }
          },
          reviews: true
        }
      });
      
      if (!customer) {
        throw new AppError('Customer not found', 404);
      }
      
      res.json({
        status: 'success',
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, firstName, lastName, phone, address, city, state, postalCode, country } = req.body;
      
      // Check if customer already exists
      const existingCustomer = await prisma.customer.findUnique({
        where: { email }
      });
      
      if (existingCustomer) {
        throw new AppError('Customer with this email already exists', 409);
      }
      
      const customer = await prisma.customer.create({
        data: {
          email,
          firstName,
          lastName,
          phone,
          address,
          city,
          state,
          postalCode,
          country
        }
      });
      
      res.status(201).json({
        status: 'success',
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customer = await prisma.customer.update({
        where: { id: Number(req.params.id) },
        data: req.body
      });
      
      res.json({
        status: 'success',
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await prisma.customer.update({
        where: { id: Number(req.params.id) },
        data: { deletedAt: new Date() }
      });
      
      res.json({
        status: 'success',
        message: 'Customer deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}