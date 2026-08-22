import express from 'express';
import { getProduct, getProducts, getProductHistory, compareProduct, getProductAISummary } from '../controllers/product.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.get('/:id/history', getProductHistory);
router.get('/:id/compare', compareProduct);
router.get('/:id/ai-summary', getProductAISummary);

export default router;
