const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, default: '', maxlength: 20000 },
    fileUrl: { type: String, default: '' },
    fileName: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now },
    // score = null nghĩa là chưa chấm
    score: { type: Number, default: null, min: 0 },
    feedback: { type: String, default: '', maxlength: 2000 },
    gradedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// mỗi bài tập thì 1 sinh viên chỉ có 1 bài nộp, nộp lại thì ghi đè
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
