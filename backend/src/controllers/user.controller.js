import User from '../models/User.js';
import SearchHistory from '../models/SearchHistory.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

export const saveProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { savedProducts: product._id }
  });

  res.json({ success: true, message: 'Product saved successfully' });
});

export const unsaveProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { savedProducts: productId }
  });
  res.json({ success: true, message: 'Product removed from saved items' });
});

export const getSearchHistory = asyncHandler(async (req, res) => {
  const history = await SearchHistory.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('query createdAt resultCount');
  res.json({ success: true, history });
});
