const Assignment = require('../models/Assignment.js');
const Submission = require('../models/Submission.js');
const Enrollment = require('../models/Enrollment.js');
const ApiError = require('../utils/ApiError.js');
const { requireManage, requireView } = require('../utils/access.js');
const { removeUploadedFile } = require('../middleware/upload.js');

// GET /api/courses/:id/assignments
const listAssignments = async (req, res) => {
  const { course, canManage } = await requireView(req.params.id, req.user);
  const assignments = await Assignment.find({ course: course._id }).sort({ createdAt: 1 });
  const ids = assignments.map((a) => a._id);

  let extra = {};
  if (canManage) {
    // giảng viên: đếm số bài đã nộp, đã chấm của từng bài
    const stats = await Submission.aggregate([
      { $match: { assignment: { $in: ids } } },
      {
        $group: {
          _id: '$assignment',
          submitted: { $sum: 1 },
          graded: { $sum: { $cond: [{ $ne: ['$score', null] }, 1, 0] } },
        },
      },
    ]);
    extra = Object.fromEntries(
      stats.map((s) => [String(s._id), { submittedCount: s.submitted, gradedCount: s.graded }])
    );
  } else {
    // sinh viên: chỉ lấy bài nộp của mình
    const mine = await Submission.find({ assignment: { $in: ids }, student: req.user._id });
    extra = Object.fromEntries(mine.map((s) => [String(s.assignment), { mySubmission: s }]));
  }

  res.json({
    assignments: assignments.map((a) => ({
      ...a.toObject(),
      ...(canManage ? { submittedCount: 0, gradedCount: 0 } : { mySubmission: null }),
      ...extra[String(a._id)],
    })),
  });
};

// POST /api/courses/:id/assignments
const createAssignment = async (req, res) => {
  const { course } = await requireManage(req.params.id, req.user);
  const { title, description, dueDate, maxScore } = req.body || {};
  const assignment = await Assignment.create({
    course: course._id,
    title,
    description,
    dueDate: dueDate || null,
    ...(maxScore !== undefined && maxScore !== '' ? { maxScore } : {}),
  });
  res.status(201).json({ assignment });
};

// GET /api/assignments/:id
const getAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Không tìm thấy bài tập');
  const { course, canManage } = await requireView(assignment.course, req.user);

  const mySubmission = canManage
    ? null
    : await Submission.findOne({ assignment: assignment._id, student: req.user._id });

  res.json({
    assignment,
    course: { _id: course._id, title: course.title },
    canManage,
    mySubmission,
  });
};

// PUT /api/assignments/:id
const updateAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Không tìm thấy bài tập');
  await requireManage(assignment.course, req.user);

  const { title, description, dueDate, maxScore } = req.body || {};
  if (title !== undefined) assignment.title = title;
  if (description !== undefined) assignment.description = description;
  if (dueDate !== undefined) assignment.dueDate = dueDate || null;
  if (maxScore !== undefined && maxScore !== '') {
    const highest = await Submission.findOne({ assignment: assignment._id, score: { $ne: null } }).sort({ score: -1 });
    if (highest && Number(maxScore) < highest.score) {
      throw new ApiError(400, `Điểm tối đa không được nhỏ hơn điểm đã chấm (${highest.score})`);
    }
    assignment.maxScore = maxScore;
  }

  await assignment.save();
  res.json({ assignment });
};

// DELETE /api/assignments/:id
const deleteAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Không tìm thấy bài tập');
  await requireManage(assignment.course, req.user);

  const submissions = await Submission.find({ assignment: assignment._id }).select('fileUrl');
  submissions.forEach((s) => removeUploadedFile(s.fileUrl));
  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();
  res.json({ message: 'Đã xóa bài tập' });
};

// GET /api/assignments/:id/submissions - giảng viên xem bài nộp của cả lớp
const listSubmissions = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Không tìm thấy bài tập');
  await requireManage(assignment.course, req.user);

  const [submissions, enrollments] = await Promise.all([
    Submission.find({ assignment: assignment._id }).populate('student', 'name email').sort({ submittedAt: 1 }),
    Enrollment.find({ course: assignment.course }).populate('student', 'name email'),
  ]);

  const submittedIds = new Set(submissions.filter((s) => s.student).map((s) => String(s.student._id)));
  const notSubmitted = enrollments
    .filter((e) => e.student && !submittedIds.has(String(e.student._id)))
    .map((e) => e.student);

  res.json({ submissions, notSubmitted });
};

module.exports = {
  listAssignments,
  createAssignment,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  listSubmissions,
};
