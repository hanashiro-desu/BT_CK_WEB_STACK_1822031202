require('dotenv').config();
const app = require('./app.js');
const connectDB = require('./config/db.js');

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error('Thiếu biến môi trường JWT_SECRET. Hãy tạo file server/.env từ .env.example');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`API đang chạy tại http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Không thể kết nối MongoDB:', err.message);
    process.exit(1);
  });
