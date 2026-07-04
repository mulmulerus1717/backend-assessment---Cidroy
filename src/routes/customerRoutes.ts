import { Router } from 'express';
import { CustomerController } from '../controllers/customerController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const customerController = new CustomerController();

router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  customerController.getAll.bind(customerController)
);

router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  customerController.getById.bind(customerController)
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  customerController.create.bind(customerController)
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  customerController.update.bind(customerController)
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  customerController.delete.bind(customerController)
);

export default router;