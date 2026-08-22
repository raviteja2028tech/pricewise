import PriceAlert from '../models/PriceAlert.js';
import Product from '../models/Product.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

export const createAlert = asyncHandler(async (req, res) => {
  const { productId, targetPrice, source } = req.body;
  if (!productId || !targetPrice) throw new AppError('Product ID and target price required', 400);

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  const alert = await PriceAlert.create({
    user: req.user._id,
    product: productId,
    targetPrice: Number(targetPrice),
    currentPrice: product.bestPrice,
    notificationEmail: req.user.email,
    source: source || 'any',
  });

  res.status(201).json({ success: true, alert });
});

export const getAlerts = asyncHandler(async (req, res) => {
  const alerts = await PriceAlert.find({ user: req.user._id })
    .populate('product', 'title slug images bestPrice brand')
    .sort({ createdAt: -1 });
  res.json({ success: true, alerts });
});

export const deleteAlert = asyncHandler(async (req, res) => {
  const alert = await PriceAlert.findOne({ _id: req.params.id, user: req.user._id });
  if (!alert) throw new AppError('Alert not found', 404);
  await alert.deleteOne();
  res.json({ success: true, message: 'Alert deleted' });
});

export const updateAlert = asyncHandler(async (req, res) => {
  const alert = await PriceAlert.findOne({ _id: req.params.id, user: req.user._id });
  if (!alert) throw new AppError('Alert not found', 404);
  if (req.body.targetPrice) alert.targetPrice = Number(req.body.targetPrice);
  if (req.body.isActive !== undefined) alert.isActive = req.body.isActive;
  await alert.save();
  res.json({ success: true, alert });
});
