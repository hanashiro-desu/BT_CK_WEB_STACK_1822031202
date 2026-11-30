const mongoose = require('mongoose');

// tài liệu của khóa học: file pdf, link video hoặc bài đọc
const materialSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề tài liệu'], trim: true, maxlength: 150 },
    type: { type: String, enum: ['pdf', 'video', 'reading'], required: true },
    url: { type: String, trim: true, default: '' }, // link video
    fileUrl: { type: String, default: '' }, // đường dẫn file PDF đã upload
    fileName: { type: String, default: '' },
    content: { type: String, default: '', maxlength: 20000 }, // nội dung bài đọc
  },
  { timestamps: true }
);

module.exports = mongoose.model('Material', materialSchema);
