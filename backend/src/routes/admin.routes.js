import express from 'express';
import { getDashboard, getUsers, getProducts, getSearchStats } from '../controllers/admin.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, restrictTo('admin'));
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/products', getProducts);
router.get('/searches', getSearchStats);

export default router;
