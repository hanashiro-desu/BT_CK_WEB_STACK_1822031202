const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const ApiError = require('../utils/ApiError.js');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXT = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.txt', '.zip', '.rar', '.png', '.jpg', '.jpeg',
];

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // đặt tên file random, không dùng tên gốc để khỏi bị trùng
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // multer đọc tên file theo latin1 nên tên tiếng Việt bị lỗi font, đổi lại sang utf8
  file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) {
    return cb(new ApiError(400, `Định dạng file không được hỗ trợ (${ALLOWED_EXT.join(', ')})`));
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 20 * 1024 * 1024 } });

const removeUploadedFile = (fileUrl) => {
  if (!fileUrl) return;
  fs.unlink(path.join(UPLOAD_DIR, path.basename(fileUrl)), () => {});
};

module.exports = upload;
module.exports.removeUploadedFile = removeUploadedFile;
