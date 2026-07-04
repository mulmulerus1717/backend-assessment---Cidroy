import { Request, Response, NextFunction } from 'express';
import { storeService } from '../services/storeService';

export class StoreController {
  async getTopProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await storeService.getTopProducts(limit);
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getRestockAlerts(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await storeService.getRestockAlerts();
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueReport(req: Request, res: Response, next: NextFunction) {
    try {
      const period = req.query.period as string || 'monthly';
      const result = await storeService.getRevenueReport(period);
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getCategoryRatings(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await storeService.getCategoryRatings();
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getSilentCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await storeService.getSilentCustomers();
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}