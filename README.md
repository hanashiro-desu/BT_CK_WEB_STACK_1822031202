# EduClass – Frontend (nhánh `frontend`)

Nhánh này chứa **giao diện người dùng** của hệ thống lớp học trực tuyến EduClass, thuộc tiểu luận cuối kỳ học phần **Phát triển ứng dụng web** (MERN Stack). Phần máy chủ nằm ở nhánh `backend`, bản đầy đủ chạy được cả hai phần nằm ở nhánh `main`.

**Công nghệ:** React 19 · Vite 8 · React Router 7 · Axios · Tailwind CSS 4 · lucide-react

## Cấu trúc thư mục

```
client/
├── index.html
├── vite.config.js          # cổng 5173, proxy /api và /uploads sang backend
└── src/
    ├── api/                # Axios instance (tự gắn JWT vào header)
    ├── context/            # AuthContext, ToastContext (quản lý state tập trung)
    ├── components/         # Layout, ProtectedRoute, các tab và form dùng chung
    └── pages/              # Trang theo vai trò
        ├── Login, Register, Dashboard, Courses, CourseDetail, AssignmentDetail
        ├── MyCourses, Grades            # Sinh viên
        ├── Teaching                     # Giảng viên
        └── admin/                       # AdminUsers, AdminCourses, AdminCategories
```

## Cài đặt và chạy

Yêu cầu: Node.js >= 20.19. Giao diện cần một backend đang chạy (nhánh `backend` hoặc `main`) ở cổng 3000.

```bash
git clone https://github.com/hanashiro-desu/BT_CK_WEB_STACK_1822031202.git
cd BT_CK_WEB_STACK_1822031202
git checkout frontend
cd client
npm install
npm start          # hoặc npm run dev – mở http://localhost:5173
```

Build bản sản phẩm: `npm run build` (ra thư mục `client/dist`), xem thử: `npm run preview`.

### Kết nối tới backend

| Cách | Khi nào dùng |
|---|---|
| Mặc định | Khi chạy ở máy, Vite tự proxy `/api` và `/uploads` sang `http://localhost:3000`, không cần cấu hình CORS |
| `VITE_PROXY_TARGET` | Đổi địa chỉ backend khi chạy `npm start`, ví dụ `VITE_PROXY_TARGET=http://localhost:4000 npm start` |
| `VITE_API_URL` | Đặt trong `client/.env` khi frontend và backend khác domain (bản build) |

## Màn hình theo vai trò

| Vai trò | Màn hình |
|---|---|
| **Chung** | Đăng nhập, đăng ký, Bảng điều khiển riêng từng vai trò, tìm khóa học trên thanh trên cùng |
| **Sinh viên** | Khám phá và lọc khóa học, ghi danh, xem bài học và tài liệu, đánh dấu đã học, nộp bài, bảng điểm |
| **Giảng viên** | Lớp giảng dạy, tạo/sửa/xóa khóa học, đăng tài liệu, giao bài tập, danh sách sinh viên, chấm điểm |
| **Quản trị viên** | Quản lý người dùng (khóa/mở khóa), danh mục khóa học, toàn bộ khóa học |

Giao diện chạy được trên màn hình điện thoại (menu trái thu gọn thành menu trượt).

## Ghi chú

- Token đăng nhập lưu trong `localStorage` (khóa `oc_token`); route yêu cầu đăng nhập được bảo vệ bằng `ProtectedRoute`.
- Tài khoản dùng thử có sau khi chạy `npm run seed` ở backend (xem README nhánh `backend`).
- Nhánh liên quan: [`main`](../../tree/main) · [`backend`](../../tree/backend) · [`test-cases`](../../tree/test-cases)
