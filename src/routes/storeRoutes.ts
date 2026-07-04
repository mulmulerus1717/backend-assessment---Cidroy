import { Router } from 'express';
import { StoreController } from '../controllers/storeController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const storeController = new StoreController();

/**
 * @swagger
 * /store/top-products:
 *   get:
 *     summary: Get top products by revenue
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of products to return
 *     responses:
 *       200:
 *         description: List of top products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get(
  '/top-products',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  storeController.getTopProducts.bind(storeController)
);

/**
 * @swagger
 * /store/restock-alerts:
 *   get:
 *     summary: Get products that need restocking
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of products with low stock
 */
router.get(
  '/restock-alerts',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  storeController.getRestockAlerts.bind(storeController)
);

/**
 * @swagger
 * /store/revenue:
 *   get:
 *     summary: Get revenue report
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *     responses:
 *       200:
 *         description: Revenue report
 */
router.get(
  '/revenue',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  storeController.getRevenueReport.bind(storeController)
);

/**
 * @swagger
 * /store/category-ratings:
 *   get:
 *     summary: Get category performance ratings
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category ratings
 */
router.get(
  '/category-ratings',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  storeController.getCategoryRatings.bind(storeController)
);

/**
 * @swagger
 * /store/silent-customers:
 *   get:
 *     summary: Get customers with no orders in last 90 days
 *     tags: [Store]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Silent customers list
 */
router.get(
  '/silent-customers',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  storeController.getSilentCustomers.bind(storeController)
);

export default router;