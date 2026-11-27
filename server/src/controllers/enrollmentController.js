const Course = require('../models/Course.js');
const Material = require('../models/Material.js');
const Enrollment = require('../models/Enrollment.js');
const ApiError = require('../utils/ApiError.js');
const { calcProgress } = require('../utils/progress.js');

// POST /api/enrollments - sinh viên ghi danh vào khóa học
const enroll = async (req, res) => {
  const { courseId } = req.body || {};
  if (typeof courseId !== 'string') throw new ApiError(400, 'Thiếu mã khóa học');
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Không tìm thấy khóa học');
  if (course.status !== 'open') throw new ApiError(400, 'Khóa học đã đóng ghi danh');

  const existed = await Enrollment.exists({ course: course._id, student: req.user._id });
  if (existed) throw new ApiError(409, 'Bạn đã ghi danh khóa học này');

  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  res.status(201).json({ enrollment });
};

// GET /api/enrollments/me - các lớp sinh viên đã ghi danh + tiến độ
const myEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: 'course',
      populate: [
        { path: 'teacher', select: 'name' },
        { path: 'category', select: 'name' },
      ],
    })
    .sort({ createdAt: -1 });

  const valid = enrollments.filter((e) => e.course);
  const materials = await Material.find({ course: { $in: valid.map((e) => e.course._id) } }).select('course');

  const result = valid.map((e) => {
    const ids = materials.filter((m) => m.course.equals(e.course._id)).map((m) => m._id);
    const progress = calcProgress(e.completedMaterials, ids);
    return {
      _id: e._id,
      course: e.course,
      enrolledAt: e.createdAt,
      totalMaterials: progress.total,
      completedCount: progress.completed,
      progress: progress.percent,
    };
  });
  res.json({ enrollments: result });
};

// PATCH /api/enrollments/:courseId/progress - đánh dấu đã học / chưa học
const updateProgress = async (req, res) => {
  const { materialId, completed } = req.body || {};
  const enrollment = await Enrollment.findOne({ course: req.params.courseId, student: req.user._id });
  if (!enrollment) throw new ApiError(403, 'Bạn chưa ghi danh khóa học này');

  if (typeof materialId !== 'string') throw new ApiError(400, 'Thiếu mã tài liệu');
  const material = await Material.findOne({ _id: materialId, course: enrollment.course });
  if (!material) throw new ApiError(404, 'Không tìm thấy tài liệu trong khóa học');

  await Enrollment.updateOne(
    { _id: enrollment._id },
    completed
      ? { $addToSet: { completedMaterials: material._id } }
      : { $pull: { completedMaterials: material._id } }
  );
  const updated = await Enrollment.findById(enrollment._id);
  res.json({ completedMaterials: updated.completedMaterials });
};

module.exports = {
  enroll,
  myEnrollments,
  updateProgress,
};
