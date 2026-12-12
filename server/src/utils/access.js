const Course = require('../models/Course.js');
const Enrollment = require('../models/Enrollment.js');
const ApiError = require('./ApiError.js');

// lấy khóa học và xem user hiện tại có quyền gì với khóa đó
// canManage: giảng viên của lớp hoặc admin
// canView: có canManage hoặc là sinh viên đã ghi danh
const loadCourseAccess = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Không tìm thấy khóa học');

  const isOwner = course.teacher.equals(user._id);
  const isAdmin = user.role === 'admin';
  const isEnrolled =
    user.role === 'student' &&
    Boolean(await Enrollment.exists({ course: course._id, student: user._id }));

  const canManage = isOwner || isAdmin;
  return { course, isOwner, isAdmin, isEnrolled, canManage, canView: canManage || isEnrolled };
};

const requireManage = async (courseId, user) => {
  const access = await loadCourseAccess(courseId, user);
  if (!access.canManage) throw new ApiError(403, 'Bạn không có quyền quản lý khóa học này');
  return access;
};

const requireView = async (courseId, user) => {
  const access = await loadCourseAccess(courseId, user);
  if (!access.canView) throw new ApiError(403, 'Bạn cần ghi danh để truy cập nội dung khóa học');
  return access;
};

// thông tin file upload để lưu vào DB
const fileInfo = (file) =>
  file ? { fileUrl: `/uploads/${file.filename}`, fileName: file.originalname } : {};

module.exports = {
  loadCourseAccess,
  requireManage,
  requireView,
  fileInfo,
};
