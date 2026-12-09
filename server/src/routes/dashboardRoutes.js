const { Router } = require('express');
const { getDashboard } = require('../controllers/dashboardController.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

// mọi vai trò đã đăng nhập đều dùng được, controller tự chọn số liệu theo vai trò
router.use(protect);

router.get('/', getDashboard);

module.exports = router;
