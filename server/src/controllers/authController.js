const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const ApiError = require('../utils/ApiError.js');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, role } = req.body || {};
  // không cho tự đăng ký làm admin: role khác teacher thì cho thành student hết
  const safeRole = role === 'teacher' ? 'teacher' : 'student';

  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json({ token: signToken(user), user });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new ApiError(400, 'Vui lòng nhập email và mật khẩu');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Email hoặc mật khẩu không đúng');
  }
  if (user.isLocked) throw new ApiError(403, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên');

  res.json({ token: signToken(user), user });
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = {
  register,
  login,
  getMe,
};
