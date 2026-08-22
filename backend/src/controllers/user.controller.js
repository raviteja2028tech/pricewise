import User from '../models/User.js';
import SearchHistory from '../models/SearchHistory.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

export const saveProduct = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.productId;
  if (!user.savedProducts.includes(productId)) {
    user.savedProducts.push(productId);
    await user.save({ validateBeforeSave: false });
  }
  res.json({ success: true, message: 'Product saved' });
});

export const unsaveProduct = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { savedProducts: req.params.productId },
  });
  res.json({ success: true, message: 'Product removed from saved' });
});

export const getSearchHistory = asyncHandler(async (req, res) => {
  const history = await SearchHistory.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('query createdAt resultCount');
  res.json({ success: true, history });
});
