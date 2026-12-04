const Assignment = require('../models/Assignment.js');
const Submission = require('../models/Submission.js');
const Enrollment = require('../models/Enrollment.js');
const ApiError = require('../utils/ApiError.js');
const { requireManage, fileInfo } = require('../utils/access.js');
const { removeUploadedFile } = require('../middleware/upload.js');

// POST /api/assignments/:id/submissions - sinh viên nộp bài (text và/hoặc file)
const submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) throw new ApiError(404, 'Không tìm thấy bài tập');

    const enrolled = await Enrollment.exists({ course: assignment.course, student: req.user._id });
    if (!enrolled) throw new ApiError(403, 'Bạn chưa ghi danh khóa học này');

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    let submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });

    if (submission?.score != null) {
      throw new ApiError(400, 'Bài đã được chấm điểm, không thể nộp lại');
    }
    if (!text && !req.file && !submission?.fileUrl) {
      throw new ApiError(400, 'Vui lòng nhập nội dung hoặc đính kèm file bài làm');
    }

    if (!submission) submission = new Submission({ assignment: assignment._id, student: req.user._id });
    submission.text = text;
    submission.submittedAt = new Date();
    const oldFileUrl = submission.fileUrl;
    if (req.file) Object.assign(submission, fileInfo(req.file));
    await submission.save();
    // lưu xong mới xóa file cũ, lỡ save lỗi thì bài cũ vẫn còn file
    if (req.file) removeUploadedFile(oldFileUrl);

    res.status(201).json({ submission });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    throw err;
  }
};

// PATCH /api/submissions/:id/grade - giảng viên chấm điểm
const gradeSubmission = async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw new ApiError(404, 'Không tìm thấy bài nộp');

  const assignment = await Assignment.findById(submission.assignment);
  await requireManage(assignment.course, req.user);

  const { score, feedback } = req.body || {};
  const value = Number(score);
  if (score === '' || score === null || score === undefined || Number.isNaN(value)) {
    throw new ApiError(400, 'Vui lòng nhập điểm hợp lệ');
  }
  if (value < 0 || value > assignment.maxScore) {
    throw new ApiError(400, `Điểm phải nằm trong khoảng 0 - ${assignment.maxScore}`);
  }

  submission.score = value;
  submission.feedback = typeof feedback === 'string' ? feedback : '';
  submission.gradedAt = new Date();
  await submission.save();

  res.json({ submission: await submission.populate('student', 'name email') });
};

// GET /api/submissions/me - bảng điểm của sinh viên
const mySubmissions = async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id })
    .populate({
      path: 'assignment',
      select: 'title maxScore dueDate course',
      populate: { path: 'course', select: 'title' },
    })
    .sort({ submittedAt: -1 });

  res.json({ submissions: submissions.filter((s) => s.assignment && s.assignment.course) });
};

module.exports = {
  submitAssignment,
  gradeSubmission,
  mySubmissions,
};
