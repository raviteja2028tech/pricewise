import express from 'express';
import { saveProduct, unsaveProduct, getSearchHistory } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/save/:productId', saveProduct);
router.delete('/save/:productId', unsaveProduct);
router.get('/search-history', getSearchHistory);

export default router;
