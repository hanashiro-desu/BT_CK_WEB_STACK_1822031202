const Course = require('../models/Course.js');
const Category = require('../models/Category.js');
const Material = require('../models/Material.js');
const Enrollment = require('../models/Enrollment.js');
const Assignment = require('../models/Assignment.js');
const Submission = require('../models/Submission.js');
const ApiError = require('../utils/ApiError.js');
const { calcProgress, averageOnTen } = require('../utils/progress.js');
const { loadCourseAccess, requireManage } = require('../utils/access.js');
const { removeUploadedFile } = require('../middleware/upload.js');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// đếm số sinh viên của từng khóa rồi gắn vào kết quả trả về
const withStudentCount = async (courses) => {
  const ids = courses.map((c) => c._id);
  const counts = await Enrollment.aggregate([
    { $match: { course: { $in: ids } } },
    { $group: { _id: '$course', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  return courses.map((c) => ({ ...c.toObject(), studentCount: map[String(c._id)] || 0 }));
};

const findCourses = (filter) =>
  Course.find(filter)
    .populate('teacher', 'name email')
    .populate('category', 'name')
    .sort({ createdAt: -1 });

const resolveCategory = async (categoryId) => {
  if (!categoryId) return null;
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(400, 'Danh mục không tồn tại');
  return category._id;
};

// GET /api/courses?q=&category= - khóa học đang mở, chưa đăng nhập cũng xem được
const listOpenCourses = async (req, res) => {
  const filter = { status: 'open' };
  const { q, category } = req.query;
  if (typeof q === 'string' && q.trim()) filter.title = new RegExp(escapeRegex(q.trim()), 'i');
  if (typeof category === 'string' && category) filter.category = category;

  res.json({ courses: await withStudentCount(await findCourses(filter)) });
};

// GET /api/courses/mine - khóa học của giảng viên đang đăng nhập
const listMyCourses = async (req, res) => {
  res.json({ courses: await withStudentCount(await findCourses({ teacher: req.user._id })) });
};

// GET /api/courses/all - admin xem tất cả khóa học
const listAllCourses = async (req, res) => {
  res.json({ courses: await withStudentCount(await findCourses({})) });
};

// GET /api/courses/:id
const getCourse = async (req, res) => {
  const access = await loadCourseAccess(req.params.id, req.user);
  const course = await access.course.populate([
    { path: 'teacher', select: 'name email' },
    { path: 'category', select: 'name' },
  ]);
  const [studentCount, materialCount, assignmentCount] = await Promise.all([
    Enrollment.countDocuments({ course: course._id }),
    Material.countDocuments({ course: course._id }),
    Assignment.countDocuments({ course: course._id }),
  ]);

  res.json({
    course: { ...course.toObject(), studentCount, materialCount, assignmentCount },
    access: { canManage: access.canManage, canView: access.canView, isEnrolled: access.isEnrolled },
  });
};

// POST /api/courses - giảng viên tạo khóa học
const createCourse = async (req, res) => {
  const { title, description, category, status } = req.body || {};
  const course = await Course.create({
    title,
    description,
    status,
    category: await resolveCategory(category),
    teacher: req.user._id,
  });
  res.status(201).json({ course });
};

// PUT /api/courses/:id - sửa khóa học (giảng viên của lớp hoặc admin)
const updateCourse = async (req, res) => {
  const { course } = await requireManage(req.params.id, req.user);
  const { title, description, category, status } = req.body || {};

  if (title !== undefined) course.title = title;
  if (description !== undefined) course.description = description;
  if (status !== undefined) course.status = status;
  if (category !== undefined) course.category = await resolveCategory(category);

  await course.save();
  res.json({ course });
};

// DELETE /api/courses/:id - xóa khóa học, xóa luôn tài liệu, bài tập, bài nộp, ghi danh
const deleteCourse = async (req, res) => {
  const { course } = await requireManage(req.params.id, req.user);

  const [materials, assignments] = await Promise.all([
    Material.find({ course: course._id }),
    Assignment.find({ course: course._id }).select('_id'),
  ]);
  const assignmentIds = assignments.map((a) => a._id);
  const submissions = await Submission.find({ assignment: { $in: assignmentIds } }).select('fileUrl');

  [...materials, ...submissions].forEach((doc) => removeUploadedFile(doc.fileUrl));

  await Promise.all([
    Submission.deleteMany({ assignment: { $in: assignmentIds } }),
    Assignment.deleteMany({ course: course._id }),
    Material.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
  ]);
  await course.deleteOne();

  res.json({ message: 'Đã xóa khóa học' });
};

// GET /api/courses/:id/students - sinh viên của lớp kèm tiến độ và điểm TB
const listCourseStudents = async (req, res) => {
  const { course } = await requireManage(req.params.id, req.user);

  const [enrollments, materials, assignments] = await Promise.all([
    Enrollment.find({ course: course._id }).populate('student', 'name email isLocked').sort({ createdAt: 1 }),
    Material.find({ course: course._id }).select('_id'),
    Assignment.find({ course: course._id }).select('_id maxScore'),
  ]);
  const submissions = await Submission.find({ assignment: { $in: assignments.map((a) => a._id) } });

  const materialIds = materials.map((m) => m._id);
  const maxScoreOf = Object.fromEntries(assignments.map((a) => [String(a._id), a.maxScore]));

  const students = enrollments
    .filter((e) => e.student)
    .map((e) => {
      const mine = submissions.filter((s) => s.student.equals(e.student._id));
      return {
        _id: e.student._id,
        name: e.student.name,
        email: e.student.email,
        enrolledAt: e.createdAt,
        progress: calcProgress(e.completedMaterials, materialIds).percent,
        submittedCount: mine.length,
        gradedCount: mine.filter((s) => s.score !== null).length,
        averageScore: averageOnTen(mine.map((s) => ({ score: s.score, maxScore: maxScoreOf[String(s.assignment)] }))),
      };
    });

  res.json({ students, assignmentCount: assignments.length });
};

module.exports = {
  listOpenCourses,
  listMyCourses,
  listAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  listCourseStudents,
};
