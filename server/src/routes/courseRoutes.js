const { Router } = require('express');
const {
  listOpenCourses,
  listMyCourses,
  listAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  listCourseStudents,
} = require('../controllers/courseController.js');
const { listMaterials, createMaterial } = require('../controllers/materialController.js');
const { listAssignments, createAssignment } = require('../controllers/assignmentController.js');
const { protect, authorize } = require('../middleware/auth.js');
const upload = require('../middleware/upload.js');

const router = Router();

router.get('/', listOpenCourses);
router.get('/mine', protect, authorize('teacher'), listMyCourses);
router.get('/all', protect, authorize('admin'), listAllCourses);
router.post('/', protect, authorize('teacher'), createCourse);

router.get('/:id', protect, getCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);
router.get('/:id/students', protect, authorize('teacher', 'admin'), listCourseStudents);

// tài liệu và bài tập của khóa học
router.get('/:id/materials', protect, listMaterials);
router.post('/:id/materials', protect, authorize('teacher', 'admin'), upload.single('file'), createMaterial);
router.get('/:id/assignments', protect, listAssignments);
router.post('/:id/assignments', protect, authorize('teacher', 'admin'), createAssignment);

module.exports = router;
