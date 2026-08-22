import User from '../models/User.js';
import Product from '../models/Product.js';
import SearchHistory from '../models/SearchHistory.js';
import PriceAlert from '../models/PriceAlert.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, totalAlerts, totalSearches] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ isActive: true }),
    PriceAlert.countDocuments({ isActive: true }),
    SearchHistory.countDocuments(),
  ]);

  const recentSearches = await SearchHistory.find().sort({ createdAt: -1 }).limit(10).select('query resultCount createdAt');
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt role');

  res.json({
    success: true,
    stats: { totalUsers, totalProducts, totalAlerts, totalSearches },
    recentSearches,
    recentUsers,
    systemHealth: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).select('-password'),
    User.countDocuments(),
  ]);
  res.json({ success: true, total, users });
});

export const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(),
  ]);
  res.json({ success: true, total, products });
});

export const getSearchStats = asyncHandler(async (req, res) => {
  const topSearches = await SearchHistory.aggregate([
    { $group: { _id: '$query', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]);
  res.json({ success: true, topSearches });
});
