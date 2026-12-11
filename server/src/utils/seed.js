// tạo dữ liệu mẫu: npm run seed
// lưu ý: chạy file này sẽ xóa hết dữ liệu cũ trong database ở MONGO_URI
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db.js');
const User = require('../models/User.js');
const Category = require('../models/Category.js');
const Course = require('../models/Course.js');
const Material = require('../models/Material.js');
const Enrollment = require('../models/Enrollment.js');
const Assignment = require('../models/Assignment.js');
const Submission = require('../models/Submission.js');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

// tạo 1 file pdf đơn giản làm tài liệu mẫu
const buildSamplePdf = (text) => {
  const stream = `BT /F1 20 Tf 60 760 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
};

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

const run = async () => {
  await connectDB();
  await Promise.all(
    [User, Category, Course, Material, Enrollment, Assignment, Submission].map((M) => M.deleteMany({}))
  );

  // user mẫu
  const [, gvHuy, gvTam, svBao, svLinh, svNhat] = await User.create([
    { name: 'Quản trị hệ thống', email: 'quantri@classroom.vn', password: 'Admin@123', role: 'admin' },
    { name: 'Đặng Quốc Huy', email: 'gv.huy@classroom.vn', password: 'Teacher@123', role: 'teacher' },
    { name: 'Lý Thanh Tâm', email: 'gv.tam@classroom.vn', password: 'Teacher@123', role: 'teacher' },
    { name: 'Ngô Gia Bảo', email: 'sv.bao@classroom.vn', password: 'Student@123', role: 'student' },
    { name: 'Trịnh Khánh Linh', email: 'sv.linh@classroom.vn', password: 'Student@123', role: 'student' },
    { name: 'Châu Minh Nhật', email: 'sv.nhat@classroom.vn', password: 'Student@123', role: 'student' },
    { name: 'Đinh Quỳnh Như', email: 'sv.nhu@classroom.vn', password: 'Student@123', role: 'student', isLocked: true },
  ], { ordered: true });

  // danh mục
  const [catCode, catDb, catNet, catSkill] = await Category.create([
    { name: 'Lập trình', description: 'Web, Java, Python và các môn lập trình cơ sở' },
    { name: 'Cơ sở dữ liệu', description: 'SQL, NoSQL, thiết kế và tối ưu truy vấn' },
    { name: 'Mạng máy tính', description: 'Cấu hình mạng, dịch vụ mạng, bảo mật cơ bản' },
    { name: 'Kỹ năng', description: 'Thuyết trình, viết báo cáo, làm việc nhóm' },
  ], { ordered: true });

  // khóa học
  const [webNode, mongo, network, skill] = await Course.create([
    {
      title: 'Phát triển ứng dụng web với Node.js',
      description:
        'Đi từ Node.js, Express đến React: viết REST API, đăng nhập bằng JWT, làm giao diện bằng React. Cuối khóa mỗi bạn làm một ứng dụng nhỏ để nộp.',
      category: catCode._id,
      teacher: gvHuy._id,
    },
    {
      title: 'Cơ sở dữ liệu NoSQL với MongoDB',
      description: 'Document, collection, thiết kế Schema, truy vấn với find và aggregate, đánh index cho các truy vấn hay dùng.',
      category: catDb._id,
      teacher: gvHuy._id,
    },
    {
      title: 'Quản trị mạng căn bản',
      description: 'Mô hình OSI và TCP/IP, chia địa chỉ IP, cấu hình router và switch trên Packet Tracer.',
      category: catNet._id,
      teacher: gvTam._id,
    },
    {
      title: 'Kỹ năng thuyết trình cho sinh viên IT',
      description: 'Cách làm slide gọn, trình bày demo sản phẩm và trả lời câu hỏi của hội đồng.',
      category: catSkill._id,
      teacher: gvTam._id,
    },
    {
      title: 'Lập trình Java hướng đối tượng',
      description: 'Lớp, đối tượng, kế thừa, đa hình và interface qua các bài tập nhỏ. (Khóa học đã đóng ghi danh)',
      category: catCode._id,
      teacher: gvTam._id,
      status: 'closed',
    },
  ], { ordered: true });

  // tài liệu
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const pdfName = 'sample-de-cuong-nodejs.pdf';
  fs.writeFileSync(path.join(UPLOAD_DIR, pdfName), buildSamplePdf('De cuong hoc phan - Phat trien ung dung web voi Node.js'));

  const nodeMaterials = await Material.create([
    {
      course: webNode._id,
      title: 'Đề cương học phần',
      type: 'pdf',
      fileUrl: `/uploads/${pdfName}`,
      fileName: 'De-cuong-NodeJS.pdf',
    },
    {
      course: webNode._id,
      title: 'Buổi 1: Cài đặt Node.js và npm',
      type: 'reading',
      content:
        'Tải Node.js bản LTS ở trang chủ nodejs.org rồi kiểm tra bằng lệnh node -v và npm -v.\n\nTạo dự án mới:\n1. Tạo thư mục, mở terminal tại thư mục đó.\n2. Chạy npm init -y để có file package.json.\n3. Cài thư viện bằng npm install, ví dụ npm install express.\n\nThư mục node_modules không đưa lên GitHub, nhớ thêm vào .gitignore.',
    },
    {
      course: webNode._id,
      title: 'Buổi 2: Video Express căn bản',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    },
    {
      course: webNode._id,
      title: 'Buổi 3: Middleware và xử lý lỗi',
      type: 'reading',
      content:
        'Middleware là hàm nhận (req, res, next). Express chạy các middleware theo thứ tự khai báo.\n\n- Middleware thường: xử lý xong thì gọi next() để chuyển tiếp.\n- Middleware lỗi: có 4 tham số (err, req, res, next), đặt cuối cùng để trả lỗi về cho client.\n\nBài tập về nhà: viết middleware ghi lại thời gian xử lý của mỗi yêu cầu.',
    },
  ], { ordered: true });
  await Material.create([
    { course: mongo._id, title: 'Document và collection', type: 'reading', content: 'Mỗi document là một đối tượng giống JSON, nhiều document gom lại thành collection...' },
    { course: mongo._id, title: 'Truy vấn với find và aggregate', type: 'reading', content: 'find dùng để lọc document, aggregate dùng khi cần nhóm và thống kê...' },
    { course: network._id, title: 'Mô hình OSI và TCP/IP', type: 'reading', content: 'Mô hình OSI có 7 tầng, TCP/IP gộp lại còn 4 tầng...' },
    { course: skill._id, title: 'Chuẩn bị slide thuyết trình', type: 'reading', content: 'Mỗi slide chỉ nên có một ý chính, chữ đủ lớn để người ngồi cuối phòng đọc được...' },
  ], { ordered: true });

  // ghi danh
  await Enrollment.create([
    { student: svBao._id, course: webNode._id, completedMaterials: nodeMaterials.slice(0, 3).map((m) => m._id) },
    { student: svBao._id, course: network._id },
    { student: svLinh._id, course: webNode._id, completedMaterials: [nodeMaterials[0]._id] },
    { student: svLinh._id, course: skill._id },
    { student: svNhat._id, course: webNode._id, completedMaterials: nodeMaterials.map((m) => m._id) },
    { student: svNhat._id, course: mongo._id },
  ], { ordered: true });

  // bài tập + bài nộp
  const [bai1, bai2] = await Assignment.create([
    {
      course: webNode._id,
      title: 'Bài 1: Thiết kế API quản lý sách',
      description: 'Liệt kê các endpoint cho ứng dụng quản lý sách của thư viện: phương thức, đường dẫn, dữ liệu gửi lên và trả về.',
      dueDate: daysFromNow(-3),
      maxScore: 10,
    },
    {
      course: webNode._id,
      title: 'Bài 2: Trang đăng nhập bằng React',
      description: 'Làm trang đăng nhập dùng useState, gọi API /api/auth/login và lưu token. Nộp link GitHub hoặc file nén.',
      dueDate: daysFromNow(7),
      maxScore: 10,
    },
    {
      course: mongo._id,
      title: 'Bài tập: Thiết kế Schema cho cửa hàng',
      description: 'Thiết kế Schema cho sản phẩm, đơn hàng, khách hàng và giải thích chỗ nào nhúng, chỗ nào tham chiếu.',
      dueDate: daysFromNow(5),
      maxScore: 100,
    },
  ], { ordered: true });

  await Submission.create([
    {
      assignment: bai1._id,
      student: svBao._id,
      text: 'GET /api/books - danh sách sách\nPOST /api/books - thêm sách\nPUT /api/books/:id - sửa thông tin sách\nDELETE /api/books/:id - xóa sách',
      submittedAt: daysFromNow(-5),
      score: 8,
      feedback: 'Đúng hướng, nên thêm mã lỗi 404 khi không tìm thấy sách.',
      gradedAt: daysFromNow(-2),
    },
    {
      assignment: bai1._id,
      student: svNhat._id,
      text: 'Em làm 6 endpoint cho sách và độc giả, có tìm kiếm theo tên sách và phân trang.',
      submittedAt: daysFromNow(-4),
      score: 9.5,
      feedback: 'Làm tốt, trình bày rõ ràng.',
      gradedAt: daysFromNow(-2),
    },
    {
      assignment: bai1._id,
      student: svLinh._id,
      text: 'Em gửi bảng endpoint cho sách và độc giả, phần mượn trả sách em chưa làm xong.',
      submittedAt: daysFromNow(-3.5),
    },
    {
      assignment: bai2._id,
      student: svNhat._id,
      text: 'Link GitHub: https://github.com/example/react-login-page',
      submittedAt: daysFromNow(-1),
    },
  ], { ordered: true });

  console.log('Đã tạo dữ liệu mẫu thành công!');
  console.log('  Admin:      quantri@classroom.vn / Admin@123');
  console.log('  Giảng viên: gv.huy@classroom.vn / Teacher@123');
  console.log('  Sinh viên:  sv.bao@classroom.vn / Student@123');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
