const User = require('../models/User.js');
const { ROLES } = User;
const ApiError = require('../utils/ApiError.js');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users?q=&role= - admin xem danh sách user
const listUsers = async (req, res) => {
  const filter = {};
  const { q, role } = req.query;
  if (typeof role === 'string' && ROLES.includes(role)) filter.role = role;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users });
};

// PATCH /api/users/:id/lock - khóa / mở khóa tài khoản
const setLock = async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'Bạn không thể khóa tài khoản của chính mình');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Không tìm thấy người dùng');

  user.isLocked = Boolean(req.body?.isLocked);
  await user.save();
  res.json({ user });
};

module.exports = {
  listUsers,
  setLock,
};
