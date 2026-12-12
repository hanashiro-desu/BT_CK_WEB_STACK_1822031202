const { Router } = require('express');
const {
  getAssignment,
  updateAssignment,
  deleteAssignment,
  listSubmissions,
} = require('../controllers/assignmentController.js');
const { submitAssignment } = require('../controllers/submissionController.js');
const { protect, authorize } = require('../middleware/auth.js');
const upload = require('../middleware/upload.js');

const router = Router();

router.use(protect);

router.get('/:id', getAssignment);
router.put('/:id', authorize('teacher', 'admin'), updateAssignment);
router.delete('/:id', authorize('teacher', 'admin'), deleteAssignment);
router.get('/:id/submissions', authorize('teacher', 'admin'), listSubmissions);
router.post('/:id/submissions', authorize('student'), upload.single('file'), submitAssignment);

module.exports = router;
