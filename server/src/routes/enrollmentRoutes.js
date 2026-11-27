const { Router } = require('express');
const { enroll, myEnrollments, updateProgress } = require('../controllers/enrollmentController.js');
const { protect, authorize } = require('../middleware/auth.js');

const router = Router();

// chỉ sinh viên mới dùng các route này
router.use(protect, authorize('student'));

router.get('/me', myEnrollments);
router.post('/', enroll);
router.patch('/:courseId/progress', updateProgress);

module.exports = router;
