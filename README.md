# EduClass – Backend (nhánh `backend`)

Nhánh này chứa **phần máy chủ (REST API)** của hệ thống lớp học trực tuyến EduClass, thuộc tiểu luận cuối kỳ học phần **Phát triển ứng dụng web** (MERN Stack). Giao diện nằm ở nhánh `frontend`, các ca kiểm thử nằm ở nhánh `test-cases`, bản đầy đủ chạy được cả hai phần nằm ở nhánh `main`.

**Công nghệ:** Node.js (CommonJS) · Express.js 5 · MongoDB + Mongoose · JWT · bcryptjs · multer · helmet · express-rate-limit

## Cấu trúc thư mục

```
server/
├── src/
│   ├── config/         # Kết nối MongoDB
│   ├── models/         # Schema: User, Category, Course, Material, Enrollment, Assignment, Submission
│   ├── controllers/    # Xử lý nghiệp vụ
│   ├── routes/         # Định nghĩa RESTful API
│   ├── middleware/     # auth (JWT + phân quyền), upload (multer), error handler
│   ├── utils/          # ApiError, kiểm tra quyền truy cập khóa học, tính tiến độ, seed dữ liệu mẫu
│   ├── app.js
│   └── server.js
├── uploads/            # File tải lên (không đưa lên Git)
└── package.json
```

## Cài đặt và chạy

Yêu cầu: Node.js >= 20.19 và MongoDB >= 6 chạy cục bộ (hoặc chuỗi kết nối MongoDB Atlas).

```bash
git clone https://github.com/hanashiro-desu/BT_CK_WEB_STACK_1822031202.git
cd BT_CK_WEB_STACK_1822031202
git checkout backend
cd server
npm install

# tạo file biến môi trường (xem bảng bên dưới)
# Windows: copy .env.example .env  (nhánh này không có sẵn .env.example, tạo file .env bằng tay)

npm run seed     # (tùy chọn) tạo dữ liệu mẫu – XÓA dữ liệu cũ trong database
npm start        # chạy API tại http://localhost:3000
```

Chạy ở chế độ tự khởi động lại khi sửa mã: `npm run dev`.

### Biến môi trường (`server/.env`)

```
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=doi_thanh_chuoi_bi_mat_dai_va_ngau_nhien
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

| Biến | Ý nghĩa |
|---|---|
| `PORT` | Cổng chạy API |
| `MONGO_URI` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | Khóa bí mật ký JWT (bắt buộc, không đưa lên Git) |
| `JWT_EXPIRES_IN` | Thời hạn token |
| `CLIENT_URL` | Địa chỉ frontend được phép gọi API (CORS) |

### Tài khoản mẫu (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `quantri@classroom.vn` | `Admin@123` |
| Giảng viên | `gv.huy@classroom.vn`, `gv.tam@classroom.vn` | `Teacher@123` |
| Sinh viên | `sv.bao@classroom.vn`, `sv.linh@classroom.vn`, `sv.nhat@classroom.vn` | `Student@123` |
| Sinh viên (bị khóa) | `sv.nhu@classroom.vn` | `Student@123` |

## API chính

Tất cả API có tiền tố `/api`. API cần đăng nhập yêu cầu header `Authorization: Bearer <token>`.

| Phương thức | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/auth/register` | Công khai | Đăng ký (Sinh viên hoặc Giảng viên) |
| POST | `/auth/login` | Công khai | Đăng nhập, trả về JWT |
| GET | `/auth/me` | Đã đăng nhập | Thông tin người dùng hiện tại |
| GET | `/users?q=&role=` | Admin | Danh sách người dùng |
| PATCH | `/users/:id/lock` | Admin | Khóa / mở khóa tài khoản |
| GET | `/categories` | Công khai | Danh sách danh mục |
| POST / PUT / DELETE | `/categories`, `/categories/:id` | Admin | Thêm / sửa / xóa danh mục |
| GET | `/courses?q=&category=` | Công khai | Khóa học đang mở |
| GET | `/courses/mine` | Teacher | Khóa học của giảng viên |
| GET | `/courses/all` | Admin | Toàn bộ khóa học |
| POST | `/courses` | Teacher | Tạo khóa học |
| GET | `/courses/:id` | Đã đăng nhập | Chi tiết khóa học |
| PUT / DELETE | `/courses/:id` | Teacher (chủ lớp), Admin | Sửa / xóa khóa học |
| GET | `/courses/:id/students` | Teacher (chủ lớp), Admin | Sinh viên đã ghi danh |
| GET / POST | `/courses/:id/materials` | Thành viên lớp / Teacher | Xem / thêm tài liệu (multipart) |
| DELETE | `/materials/:id` | Teacher (chủ lớp), Admin | Xóa tài liệu |
| GET | `/enrollments/me` | Student | Khóa học đã ghi danh kèm tiến độ |
| POST | `/enrollments` | Student | Ghi danh |
| PATCH | `/enrollments/:courseId/progress` | Student | Đánh dấu bài đã học |
| GET / POST | `/courses/:id/assignments` | Thành viên lớp / Teacher | Xem / tạo bài tập |
| GET / PUT / DELETE | `/assignments/:id` | Thành viên lớp / Teacher | Chi tiết / sửa / xóa bài tập |
| GET | `/assignments/:id/submissions` | Teacher (chủ lớp), Admin | Bài nộp của cả lớp |
| POST | `/assignments/:id/submissions` | Student | Nộp bài (multipart: `text`, `file`) |
| PATCH | `/submissions/:id/grade` | Teacher (chủ lớp), Admin | Chấm điểm |
| GET | `/submissions/me` | Student | Bảng điểm của tôi |
| GET | `/dashboard` | Đã đăng nhập | Số liệu Bảng điều khiển theo vai trò |

## Ghi chú

- Nhánh này **không có** bộ kiểm thử; các ca Jest + Supertest nằm ở nhánh `test-cases`. Muốn chạy test, chép thư mục `server/tests/` từ nhánh đó vào `server/` rồi chạy `npm test`.
- `node_modules/`, `.env` và `server/uploads/` đã nằm trong `.gitignore`.
- Nhánh liên quan: [`main`](../../tree/main) · [`frontend`](../../tree/frontend) · [`test-cases`](../../tree/test-cases)
