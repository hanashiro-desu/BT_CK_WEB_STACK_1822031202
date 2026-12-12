// lỗi có kèm status code, throw ở controller rồi để middleware/error.js trả về
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
