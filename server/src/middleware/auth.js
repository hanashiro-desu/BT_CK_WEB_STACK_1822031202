const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const ApiError = require('../utils/ApiError.js');

// kiểm tra token gửi lên trong header Authorization: Bearer <token>
const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Bạn chưa đăng nhập');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
  }

  // lấy lại user trong DB, tài khoản bị khóa hoặc bị xóa thì chặn luôn
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'Tài khoản không còn tồn tại');
  if (user.isLocked) throw new ApiError(403, 'Tài khoản của bạn đã bị khóa');

  req.user = user;
  next();
};

// chỉ cho các role truyền vào đi tiếp, vd: authorize('admin', 'teacher')
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, 'Bạn không có quyền thực hiện thao tác này');
  }
  next();
};

module.exports = {
  protect,
  authorize,
};
