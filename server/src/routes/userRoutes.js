const { Router } = require('express');
const { listUsers, setLock } = require('../controllers/userController.js');
const { protect, authorize } = require('../middleware/auth.js');

const router = Router();

// các route ở đây chỉ admin dùng được
router.use(protect, authorize('admin'));

router.get('/', listUsers);
router.patch('/:id/lock', setLock);

module.exports = router;
