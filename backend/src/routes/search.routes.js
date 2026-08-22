import express from 'express';
import { searchProducts } from '../controllers/search.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', searchProducts);

export default router;
