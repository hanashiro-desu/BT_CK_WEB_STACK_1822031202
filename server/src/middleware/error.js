const multer = require('multer');

const notFound = (req, res) => {
  res.status(404).json({ message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}` });
};

// gom hết lỗi về đây, trả về dạng { message } cho frontend hiển thị
// phải đủ 4 tham số (có next) thì express mới hiểu đây là middleware xử lý lỗi
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Mã định danh (ID) không hợp lệ';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0];
    message = field === 'email' ? 'Email đã được sử dụng' : 'Dữ liệu đã tồn tại';
  } else if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File vượt quá dung lượng cho phép (20MB)' : err.message;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Dữ liệu JSON không hợp lệ';
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Lỗi máy chủ';
  }

  res.status(status).json({ message });
};

module.exports = {
  notFound,
  errorHandler,
};
