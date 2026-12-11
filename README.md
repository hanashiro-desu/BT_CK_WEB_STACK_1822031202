# EduClass – Hệ thống Lớp học Trực tuyến (MERN Stack)

Tiểu luận cuối kỳ học phần **Phát triển ứng dụng web** (đề: Lập trình Web – MERN Stack).
Web lớp học trực tuyến: giảng viên tạo khóa học, đăng tài liệu, giao và chấm bài; sinh viên ghi danh, học, nộp bài và xem tiến độ; quản trị viên quản lý người dùng và danh mục.

**Công nghệ:** MongoDB · Express.js 5 · React 19 (Vite) · Node.js (CommonJS) · Mongoose · JWT · Tailwind CSS · lucide-react · Jest + Supertest


## Tính năng

| Vai trò | Chức năng |
|---|---|
| **Chung** | Bảng điều khiển riêng cho từng vai trò · Ô tìm khóa học trên thanh trên cùng · Đăng ký / đăng nhập bằng JWT, mật khẩu băm bằng bcrypt, phân quyền 3 vai trò (Admin, Teacher, Student) |
| **Giảng viên** | CRUD khóa học của mình · Đăng tài liệu (file PDF, link video, bài đọc) · Tạo / sửa / xóa bài tập · Xem danh sách sinh viên ghi danh kèm tiến độ và điểm trung bình · Chấm điểm và nhận xét bài nộp · Danh sách bài nộp chờ chấm trên Bảng điều khiển |
| **Sinh viên** | Bảng điều khiển với danh sách việc cần làm kèm nhãn thời gian còn lại tới hạn nộp · Xem, tìm kiếm, lọc khóa học đang mở · Ghi danh khóa học · Xem bài học, tải tài liệu · Đánh dấu bài đã học để theo dõi tiến độ · Nộp bài (văn bản và/hoặc file) · Xem bảng điểm |
| **Quản trị viên** | Xem, tìm kiếm người dùng · Khóa / mở khóa tài khoản · CRUD danh mục khóa học · Sửa / xóa mọi khóa học |

## Cấu trúc thư mục

```
online-classroom/
├── server/                 # Backend: Node.js + Express + Mongoose
│   ├── src/
│   │   ├── config/         # Kết nối MongoDB
│   │   ├── models/         # Mongoose Schema: User, Category, Course, Material, Enrollment, Assignment, Submission
│   │   ├── controllers/    # Xử lý nghiệp vụ
│   │   ├── routes/         # Định nghĩa RESTful API
│   │   ├── middleware/     # auth (JWT + phân quyền), upload (multer), error handler
│   │   ├── utils/          # ApiError, kiểm tra quyền truy cập khóa học, seed dữ liệu mẫu
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/              # Kiểm thử đơn vị (Jest) và tích hợp API (Supertest)
│   ├── uploads/            # File tải lên (không đưa lên Git)
│   └── .env.example
├── client/                 # Frontend: React + Vite + Tailwind CSS
│   └── src/
│       ├── api/            # Axios instance (tự gắn JWT)
│       ├── context/        # AuthContext, ToastContext (quản lý state tập trung)
│       ├── components/     # Layout, ProtectedRoute, các tab và form dùng chung
│       └── pages/          # Các trang theo vai trò
└── docs/                   # Báo cáo PDF, ảnh chụp màn hình, sơ đồ draw.io (docs/diagrams/*.drawio)
```

## Cài đặt và khởi chạy

### Yêu cầu

- Node.js **>= 20.19** (Vite 8 yêu cầu từ bản này trở lên)
- MongoDB **>= 6** chạy cục bộ (hoặc chuỗi kết nối MongoDB Atlas)

### Các bước

```bash
# 1. Tải mã nguồn
git clone <link-repository>
cd online-classroom

# 2. Cài thư viện cho server và client
npm run install:all

# 3. Tạo file biến môi trường cho server rồi chỉnh sửa giá trị (MONGO_URI, JWT_SECRET)
cp server/.env.example server/.env

# 4. (Tùy chọn) Tạo dữ liệu mẫu – lưu ý: lệnh này XÓA dữ liệu cũ trong database
npm run seed

# 5. Chạy đồng thời backend (cổng 3000) và frontend (cổng 5173)
npm start
```

Mở trình duyệt tại **http://localhost:5173**.

Có thể chạy riêng từng phần: `npm run server` và `npm run client`.

> Nếu chưa cài MongoDB, có thể chạy nhanh bằng Docker: `docker run -d -p 27017:27017 --name mongo mongo:7`

### Biến môi trường (`server/.env`)

| Biến | Ý nghĩa | Ví dụ |
|---|---|---|
| `PORT` | Cổng chạy API | `3000` |
| `MONGO_URI` | Chuỗi kết nối MongoDB | `mongodb://127.0.0.1:27017/online_classroom` |
| `JWT_SECRET` | Khóa bí mật ký JWT (bắt buộc) | chuỗi ngẫu nhiên, dài |
| `JWT_EXPIRES_IN` | Thời hạn token | `7d` |
| `CLIENT_URL` | Địa chỉ frontend được phép gọi API (CORS) | `http://localhost:5173` |

### Tài khoản mẫu (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `quantri@classroom.vn` | `Admin@123` |
| Giảng viên | `gv.huy@classroom.vn` | `Teacher@123` |
| Giảng viên | `gv.tam@classroom.vn` | `Teacher@123` |
| Sinh viên | `sv.bao@classroom.vn` | `Student@123` |
| Sinh viên | `sv.linh@classroom.vn`, `sv.nhat@classroom.vn` | `Student@123` |
| Sinh viên (bị khóa) | `sv.nhu@classroom.vn` | `Student@123` |

Tài khoản đăng ký mới qua giao diện chỉ có thể là Sinh viên hoặc Giảng viên; tài khoản Admin được tạo bằng lệnh seed.

## Kiểm thử

### Kiểm thử tự động bằng Jest

Backend có 34 ca test (29 ca tích hợp API + 5 ca đơn vị): test đơn vị bằng **Jest** (`server/tests/progress.test.js`) và test API bằng **Supertest** (`server/tests/api.test.js`). Phải bật MongoDB trước khi chạy, nếu không cả bộ API test sẽ lỗi cùng lúc. Test dùng database riêng `online_classroom_test` nên không đụng vào dữ liệu thật.

```bash
npm test             # chạy bộ kiểm thử
npm run test:coverage  # kèm báo cáo độ bao phủ mã (server/coverage/)
```

Mỗi lần push lên nhánh main hoặc mở pull request, GitHub Actions (`.github/workflows/ci.yml`) tự chạy test và build frontend.

## API chính

Tất cả API có tiền tố `/api`. API cần đăng nhập yêu cầu header `Authorization: Bearer <token>`.

| Phương thức | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/auth/register` | Công khai | Đăng ký |
| POST | `/auth/login` | Công khai | Đăng nhập, trả về JWT |
| GET | `/auth/me` | Đã đăng nhập | Thông tin người dùng hiện tại |
| GET | `/users?q=&role=` | Admin | Danh sách người dùng (tìm kiếm, lọc theo vai trò) |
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
| GET | `/dashboard` | Đã đăng nhập | Số liệu Bảng điều khiển (mỗi vai trò nhận một bộ số liệu khác nhau) |


## Ghi chú

- `node_modules/`, `.env` và file người dùng tải lên (`server/uploads/`) đã nằm trong `.gitignore`.
- Build frontend: `npm run build` (ra thư mục `client/dist`). Khi chạy ở máy thì Vite tự proxy `/api` và `/uploads` sang cổng 3000 nên không cần cấu hình CORS. Nếu frontend và backend khác domain thì đặt `VITE_API_URL` trong `client/.env`.
