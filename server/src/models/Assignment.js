const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề bài tập'], trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    dueDate: { type: Date, default: null },
    maxScore: { type: Number, default: 10, min: [1, 'Điểm tối đa phải lớn hơn 0'], max: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
