const User = require('../models/User.js');
const Course = require('../models/Course.js');
const Material = require('../models/Material.js');
const Enrollment = require('../models/Enrollment.js');
const Assignment = require('../models/Assignment.js');
const Submission = require('../models/Submission.js');
const { calcProgress, averageOnTen } = require('../utils/progress.js');

// xếp theo hạn nộp tăng dần, bài không có hạn nộp xếp cuối
const byDueDate = (a, b) => {
  if (!a.dueDate && !b.dueDate) return 0;
  if (!a.dueDate) return 1;
  if (!b.dueDate) return -1;
  return a.dueDate - b.dueDate;
};

const brief = (course) => (course ? { _id: course._id, title: course.title } : null);

// số liệu cho sinh viên: tiến độ, việc cần làm, điểm mới nhất
const studentDashboard = async (user) => {
  const enrollments = (
    await Enrollment.find({ student: user._id }).populate('course', 'title')
  ).filter((e) => e.course);
  const courseIds = enrollments.map((e) => e.course._id);

  const [materials, assignments, submissions] = await Promise.all([
    Material.find({ course: { $in: courseIds } }).select('course'),
    Assignment.find({ course: { $in: courseIds } }).populate('course', 'title'),
    Submission.find({ student: user._id }).populate({
      path: 'assignment',
      select: 'title maxScore course',
      populate: { path: 'course', select: 'title' },
    }),
  ]);

  // tiến độ trung bình các lớp, dùng lại calcProgress như trang Lớp của tôi
  const percents = enrollments.map((e) => {
    const ids = materials.filter((m) => m.course.equals(e.course._id)).map((m) => m._id);
    return calcProgress(e.completedMaterials, ids).percent;
  });
  const avgProgress = percents.length
    ? Math.round(percents.reduce((sum, p) => sum + p, 0) / percents.length)
    : 0;

  // việc cần làm = bài tập của các lớp đã ghi danh mà sinh viên chưa nộp
  const submittedIds = new Set(submissions.map((s) => String(s.assignment?._id)));
  const now = Date.now();
  const todo = assignments
    .filter((a) => a.course && !submittedIds.has(String(a._id)))
    .sort(byDueDate)
    .map((a) => ({
      _id: a._id,
      title: a.title,
      dueDate: a.dueDate,
      maxScore: a.maxScore,
      course: brief(a.course),
      overdue: Boolean(a.dueDate && a.dueDate.getTime() < now),
    }));

  const graded = submissions.filter((s) => s.assignment && s.score !== null && s.score !== undefined);
  const avgScore = averageOnTen(graded.map((s) => ({ score: s.score, maxScore: s.assignment.maxScore })));

  const recentGrades = graded
    .filter((s) => s.assignment.course)
    .sort((a, b) => b.gradedAt - a.gradedAt)
    .slice(0, 5)
    .map((s) => ({
      _id: s._id,
      score: s.score,
      feedback: s.feedback,
      gradedAt: s.gradedAt,
      assignment: { _id: s.assignment._id, title: s.assignment.title, maxScore: s.assignment.maxScore },
      course: brief(s.assignment.course),
    }));

  return {
    stats: { courses: enrollments.length, avgProgress, unsubmitted: todo.length, avgScore },
    todo,
    recentGrades,
  };
};

// số liệu cho giảng viên: các lớp phụ trách và bài nộp đang chờ chấm
const teacherDashboard = async (user) => {
  const courses = await Course.find({ teacher: user._id }).select('title');
  const courseIds = courses.map((c) => c._id);

  const [enrollments, assignments] = await Promise.all([
    Enrollment.countDocuments({ course: { $in: courseIds } }),
    Assignment.find({ course: { $in: courseIds } }).select('title maxScore course'),
  ]);
  const assignmentMap = Object.fromEntries(assignments.map((a) => [String(a._id), a]));
  const courseMap = Object.fromEntries(courses.map((c) => [String(c._id), c]));

  // chưa chấm = score còn null, bài nộp sớm xếp trước
  const pendingFilter = { assignment: { $in: assignments.map((a) => a._id) }, score: null };
  const [pendingCount, pendingList] = await Promise.all([
    Submission.countDocuments(pendingFilter),
    Submission.find(pendingFilter).populate('student', 'name').sort({ submittedAt: 1 }).limit(10),
  ]);

  const pending = pendingList
    .filter((s) => s.student)
    .map((s) => {
      const a = assignmentMap[String(s.assignment)];
      return {
        _id: s._id,
        submittedAt: s.submittedAt,
        student: { _id: s.student._id, name: s.student.name },
        assignment: { _id: a._id, title: a.title, maxScore: a.maxScore },
        course: brief(courseMap[String(a.course)]),
      };
    });

  return {
    stats: { courses: courses.length, enrollments, assignments: assignments.length, pending: pendingCount },
    pending,
  };
};

// số liệu toàn hệ thống cho quản trị viên
const adminDashboard = async () => {
  const [users, roleCounts, locked, courses, openCourses, enrollments, newestUsers] = await Promise.all([
    User.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.countDocuments({ isLocked: true }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'open' }),
    Enrollment.countDocuments(),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email role isLocked createdAt'),
  ]);

  const byRole = { admin: 0, teacher: 0, student: 0 };
  roleCounts.forEach((r) => {
    byRole[r._id] = r.count;
  });

  return {
    stats: { users, byRole, locked, courses, openCourses, enrollments },
    newestUsers,
  };
};

const BUILDERS = { student: studentDashboard, teacher: teacherDashboard, admin: adminDashboard };

// GET /api/dashboard - số liệu cho trang Bảng điều khiển, mỗi vai trò nhận một bộ khác nhau
const getDashboard = async (req, res) => {
  const data = await BUILDERS[req.user.role](req.user);
  res.json({ role: req.user.role, ...data });
};

module.exports = { getDashboard };
