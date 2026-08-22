import User from '../models/User.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function sendTokenResponse(user, statusCode, res) {
  const token = user.generateJWT();
  res.cookie('jwt', token, cookieOptions);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new AppError('Email already registered', 400);

  const user = await User.create({ name, email, password });
  sendTokenResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  sendTokenResponse(user, 200, res);
});

export const logout = asyncHandler(async (req, res) => {
  res.cookie('jwt', 'logged_out', { ...cookieOptions, maxAge: 10 });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedProducts', 'title bestPrice bestSource slug images');
  res.status(200).json({ success: true, user });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { currentPassword, newPassword } = req.body;
  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is wrong', 401);
  }
  user.password = newPassword;
  await user.save();
  sendTokenResponse(user, 200, res);
});
