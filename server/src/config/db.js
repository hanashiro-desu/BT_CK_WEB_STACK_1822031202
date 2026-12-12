const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_classroom';
  const conn = await mongoose.connect(uri);
  console.log(`Đã kết nối MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
