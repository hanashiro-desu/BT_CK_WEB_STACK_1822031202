const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, getMe } = require('../controllers/authController.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

// giới hạn số lần gọi login / register, tránh bị dò mật khẩu
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Bạn thao tác quá nhiều lần, vui lòng thử lại sau' },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', protect, getMe);

module.exports = router;
