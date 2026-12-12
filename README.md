# EduClass – Kiểm thử (nhánh `test-cases`)

Nhánh này chứa **bộ kiểm thử tự động cho backend** của hệ thống lớp học trực tuyến EduClass, thuộc tiểu luận cuối kỳ học phần **Phát triển ứng dụng web** (MERN Stack). Gồm **34 ca kiểm thử**: 29 ca tích hợp API bằng **Supertest** và 5 ca đơn vị bằng **Jest**.

## Nội dung

```
server/tests/
├── api.test.js         # 29 ca tích hợp API (API01 – API29): xác thực, phân quyền, khóa học, ghi danh, bài tập, nộp bài, chấm điểm
└── progress.test.js    # 5 ca đơn vị (UT01 – UT05): hàm tính tiến độ học và điểm trung bình
```

| Nhóm (`describe`) | Ca | Nội dung chính |
|---|---|---|
| Xác thực và phân quyền | API01 – API07 | Đăng ký không lộ mật khẩu, không tự đăng ký admin, email trùng (409), sai mật khẩu (401), thiếu token, chặn sai vai trò |
| Khóa học và ghi danh | API08 – API16 | Tạo và xem khóa học, chưa ghi danh thì không xem được, ghi danh, thêm/xóa tài liệu và tiến độ, chủ lớp mới được sửa, tải PDF tên tiếng Việt, mã khóa học sai định dạng |
| Bài tập, nộp bài và chấm điểm | API17 – API22 | Tạo bài tập, nộp bài rỗng bị từ chối, điểm vượt thang bị từ chối, chấm điểm, xem danh sách bài tập, sửa bài tập |
| Bảng điều khiển | API23 – API25 | Số liệu riêng cho sinh viên, giảng viên và admin |
| Quản trị | API26 – API29 | Quản lý danh mục, tài khoản bị khóa không đăng nhập được, xóa khóa học kéo theo xóa bài tập và bài nộp |
| Kiểm thử đơn vị (`progress.test.js`) | UT01 – UT05 | Hàm tính phần trăm tiến độ học và điểm trung bình |

Danh sách chi tiết từng ca nằm ở Chương 4 của báo cáo.

## Cách chạy

Các test cần mã nguồn backend, vì vậy cần ghép nhánh này với nhánh `backend` (hoặc chạy trên `main`, nơi đã có đủ cả hai).

```bash
git clone https://github.com/hanashiro-desu/BT_CK_WEB_STACK_1822031202.git
cd BT_CK_WEB_STACK_1822031202
git checkout backend
git checkout origin/test-cases -- server/tests     # chép thư mục tests vào nhánh backend
cd server
npm install
npm test                  # chạy toàn bộ
npm run test:coverage     # kèm báo cáo độ bao phủ mã (server/coverage/)
```

Lưu ý:

- **Phải bật MongoDB trước khi chạy**, nếu không cả bộ API test sẽ lỗi cùng lúc.
- Test dùng database riêng `online_classroom_test` (đổi bằng biến `MONGO_URI_TEST`), không đụng vào dữ liệu thật.
- Các ca trong một nhóm chạy nối tiếp, ca sau dùng lại dữ liệu ca trước tạo ra, nên Jest được chạy với `--runInBand`.
- Khi chạy trên nhánh `main`, GitHub Actions (`.github/workflows/ci.yml`) tự chạy bộ test này mỗi lần push hoặc mở pull request.

## Kiểm thử API bằng Postman

Ngoài Jest, báo cáo còn dùng Postman (Collection Runner) với 61 yêu cầu, 87 phép kiểm tra chia thành 8 thư mục: Xác thực, Phân quyền, Quản trị viên, Giảng viên, Sinh viên, Chấm điểm, Dọn dẹp, Tải PDF. Kết quả và ảnh chụp từng yêu cầu nằm ở Chương 4 của báo cáo.

- Nhánh liên quan: [`main`](../../tree/main) · [`backend`](../../tree/backend) · [`frontend`](../../tree/frontend)
