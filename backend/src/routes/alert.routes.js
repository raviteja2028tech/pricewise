import express from 'express';
import { createAlert, getAlerts, deleteAlert, updateAlert } from '../controllers/alert.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getAlerts).post(createAlert);
router.route('/:id').delete(deleteAlert).patch(updateAlert);

export default router;
