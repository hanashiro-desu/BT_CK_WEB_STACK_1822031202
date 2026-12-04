const { Router } = require('express');
const { gradeSubmission, mySubmissions } = require('../controllers/submissionController.js');
const { protect, authorize } = require('../middleware/auth.js');

const router = Router();

router.use(protect);

router.get('/me', authorize('student'), mySubmissions);
router.patch('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
