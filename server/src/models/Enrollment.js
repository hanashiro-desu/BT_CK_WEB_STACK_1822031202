const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    // các bài sinh viên đã đánh dấu học xong, dùng để tính tiến độ
    completedMaterials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
  },
  { timestamps: true }
);

// 1 sinh viên chỉ được ghi danh 1 lần vào 1 khóa
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
