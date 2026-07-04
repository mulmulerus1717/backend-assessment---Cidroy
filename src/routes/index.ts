import { Router } from 'express';
import productRoutes from './productRoutes';
import authRoutes from './authRoutes';
import storeRoutes from './storeRoutes';
import categoryRoutes from './categoryRoutes';
import orderRoutes from './orderRoutes';
import customerRoutes from './customerRoutes';

const router = Router();

router.use('/products', productRoutes);
router.use('/auth', authRoutes);
router.use('/store', storeRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/customers', customerRoutes);

export default router;