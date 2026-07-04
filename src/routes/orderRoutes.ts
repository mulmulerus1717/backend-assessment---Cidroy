import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const orderController = new OrderController();

router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  orderController.getAll.bind(orderController)
);

router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  orderController.getById.bind(orderController)
);

router.post(
  '/',
  authenticate, // This makes userId available in req.user
  authorize('ADMIN', 'MANAGER'),
  orderController.create.bind(orderController)
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  orderController.updateStatus.bind(orderController)
);

export default router;