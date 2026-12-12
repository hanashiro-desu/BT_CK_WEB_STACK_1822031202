// test API bằng supertest, nhớ bật MongoDB trước khi chạy
// dùng database riêng online_classroom_test cho khỏi đụng dữ liệu thật
// các ca trong một nhóm chạy nối tiếp, ca sau dùng lại dữ liệu ca trước tạo ra
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'khoa-bi-mat-chi-dung-khi-test';
const MONGO_URI_TEST = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/online_classroom_test';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Enrollment = require('../src/models/Enrollment');
const Assignment = require('../src/models/Assignment');
const Submission = require('../src/models/Submission');

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const dangKy = async (name, email, role) => {
  const res = await request(app).post('/api/auth/register').send({ name, email, password: '123456', role });
  return res.body;
};

let teacher;
let student;
let student2;
let adminToken;
let courseId;
let readingId;
let assignmentId;
let assignment2Id;
let submissionId;
let categoryId;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI_TEST);
  await mongoose.connection.dropDatabase();

  teacher = await dangKy('Giảng viên Test', 'gv@test.vn', 'teacher');
  student = await dangKy('Sinh viên Test', 'sv@test.vn', 'student');
  student2 = await dangKy('Sinh viên Hai', 'sv2@test.vn', 'student');

  // admin không đăng ký qua API được nên tạo thẳng trong DB
  await User.create({ name: 'Admin Test', email: 'admin@test.vn', password: '123456', role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.vn', password: '123456' });
  adminToken = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Xác thực & phân quyền', () => {
  test('API01: Đăng ký trả về token và không lộ mật khẩu', () => {
    expect(teacher.token).toBeDefined();
    expect(teacher.user.role).toBe('teacher');
    expect(teacher.user.password).toBeUndefined();
  });

  test('API02: Không thể tự đăng ký vai trò admin', async () => {
    const body = await dangKy('Kẻ gian', 'hack@test.vn', 'admin');
    expect(body.user.role).toBe('student');
  });

  test('API03: Email trùng trả về 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Trùng', email: 'sv@test.vn', password: '123456' });
    expect(res.status).toBe(409);
  });

  test('API04: Đăng nhập sai mật khẩu trả về 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'sv@test.vn', password: 'sai' });
    expect(res.status).toBe(401);
  });

  test('API05: Gọi API cần đăng nhập mà không có token trả về 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('API06: Sinh viên không được tạo khóa học (403)', async () => {
    const res = await request(app).post('/api/courses').set(auth(student.token)).send({ title: 'Lớp lậu' });
    expect(res.status).toBe(403);
  });

  test('API07: Chỉ admin được xem danh sách người dùng', async () => {
    const forbidden = await request(app).get('/api/users').set(auth(teacher.token));
    expect(forbidden.status).toBe(403);

    const ok = await request(app).get('/api/users').set(auth(adminToken));
    expect(ok.status).toBe(200);
    expect(ok.body.users.length).toBeGreaterThanOrEqual(4);
  });
});

describe('Khóa học & ghi danh', () => {
  test('API08: Giảng viên tạo khóa học (201)', async () => {
    const res = await request(app)
      .post('/api/courses')
      .set(auth(teacher.token))
      .send({ title: 'Lập trình Web', description: 'MERN Stack' });
    expect(res.status).toBe(201);
    courseId = res.body.course._id;
  });

  test('API09: GET /api/courses trả về danh sách khóa học đang mở', async () => {
    const res = await request(app).get('/api/courses');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.courses)).toBe(true);
    expect(res.body.courses[0].title).toBe('Lập trình Web');
  });

  test('API10: Sinh viên chưa ghi danh không xem được tài liệu (403)', async () => {
    const res = await request(app).get(`/api/courses/${courseId}/materials`).set(auth(student.token));
    expect(res.status).toBe(403);
  });

  test('API11: Sinh viên ghi danh thành công, ghi danh lần hai trả về 409', async () => {
    const first = await request(app).post('/api/enrollments').set(auth(student.token)).send({ courseId });
    expect(first.status).toBe(201);

    const second = await request(app).post('/api/enrollments').set(auth(student.token)).send({ courseId });
    expect(second.status).toBe(409);
  });

  test('API12: Giảng viên thêm bài đọc, sinh viên đánh dấu đã học thì tiến độ là 100%', async () => {
    const created = await request(app)
      .post(`/api/courses/${courseId}/materials`)
      .set(auth(teacher.token))
      .field('title', 'Bài 1')
      .field('type', 'reading')
      .field('content', 'Nội dung bài đọc');
    expect(created.status).toBe(201);
    readingId = created.body.material._id;

    const marked = await request(app)
      .patch(`/api/enrollments/${courseId}/progress`)
      .set(auth(student.token))
      .send({ materialId: readingId, completed: true });
    expect(marked.status).toBe(200);

    const mine = await request(app).get('/api/enrollments/me').set(auth(student.token));
    expect(mine.body.enrollments[0].progress).toBe(100);
  });

  test('API13: Giảng viên xóa tài liệu thì tiến độ được tính lại theo số bài còn lại', async () => {
    const extra = await request(app)
      .post(`/api/courses/${courseId}/materials`)
      .set(auth(teacher.token))
      .field('title', 'Bài 2')
      .field('type', 'reading')
      .field('content', 'Bài chưa học');
    expect(extra.status).toBe(201);

    const before = await request(app).get('/api/enrollments/me').set(auth(student.token));
    expect(before.body.enrollments[0].progress).toBe(50);

    const removed = await request(app).delete(`/api/materials/${extra.body.material._id}`).set(auth(teacher.token));
    expect(removed.status).toBe(200);

    const after = await request(app).get('/api/enrollments/me').set(auth(student.token));
    expect(after.body.enrollments[0].progress).toBe(100);
  });

  test('API14: Giảng viên khác không được sửa khóa học (403)', async () => {
    const other = await dangKy('GV khác', 'gv2@test.vn', 'teacher');
    const res = await request(app).put(`/api/courses/${courseId}`).set(auth(other.token)).send({ title: 'Chiếm lớp' });
    expect(res.status).toBe(403);
  });

  test('API15: Giảng viên tải lên PDF tên tiếng Việt; tệp sai định dạng bị từ chối (400)', async () => {
    const ok = await request(app)
      .post(`/api/courses/${courseId}/materials`)
      .set(auth(teacher.token))
      .field('title', 'Đề cương')
      .field('type', 'pdf')
      .attach('file', Buffer.from('%PDF-1.4 test'), 'Đề cương NodeJS.pdf');
    expect(ok.status).toBe(201);
    // tên tiếng Việt phải giữ nguyên, không bị lỗi font
    expect(ok.body.material.fileName).toBe('Đề cương NodeJS.pdf');
    expect(ok.body.material.fileUrl).toMatch(/^\/uploads\//);

    const bad = await request(app)
      .post(`/api/courses/${courseId}/materials`)
      .set(auth(teacher.token))
      .field('title', 'File lạ')
      .field('type', 'pdf')
      .attach('file', Buffer.from('MZ'), 'virus.exe');
    expect(bad.status).toBe(400);

    // xóa tài liệu PDF để tiến độ của các ca sau không bị lệch (đồng thời xóa luôn file trên đĩa)
    const removed = await request(app).delete(`/api/materials/${ok.body.material._id}`).set(auth(teacher.token));
    expect(removed.status).toBe(200);
  });

  test('API16: Mã khóa học sai định dạng trả về 400, khóa học không tồn tại trả về 404', async () => {
    const malformed = await request(app).get('/api/courses/abc').set(auth(student.token));
    expect(malformed.status).toBe(400);

    const missing = await request(app)
      .get(`/api/courses/${new mongoose.Types.ObjectId()}`)
      .set(auth(student.token));
    expect(missing.status).toBe(404);
  });
});

describe('Bài tập, nộp bài & chấm điểm', () => {
  test('API17: Giảng viên tạo bài tập', async () => {
    const res = await request(app)
      .post(`/api/courses/${courseId}/assignments`)
      .set(auth(teacher.token))
      .send({ title: 'Bài tập 1', maxScore: 10 });
    expect(res.status).toBe(201);
    assignmentId = res.body.assignment._id;
  });

  test('API18: Nộp bài rỗng bị từ chối (400), nộp bài có nội dung thành công (201)', async () => {
    const empty = await request(app).post(`/api/assignments/${assignmentId}/submissions`).set(auth(student.token));
    expect(empty.status).toBe(400);

    const ok = await request(app)
      .post(`/api/assignments/${assignmentId}/submissions`)
      .set(auth(student.token))
      .field('text', 'Bài làm của em');
    expect(ok.status).toBe(201);
    submissionId = ok.body.submission._id;
  });

  test('API19: Điểm vượt thang điểm bị từ chối (400)', async () => {
    const res = await request(app)
      .patch(`/api/submissions/${submissionId}/grade`)
      .set(auth(teacher.token))
      .send({ score: 11 });
    expect(res.status).toBe(400);
  });

  test('API20: Giảng viên chấm điểm, sinh viên được xem điểm và không nộp lại được', async () => {
    const graded = await request(app)
      .patch(`/api/submissions/${submissionId}/grade`)
      .set(auth(teacher.token))
      .send({ score: 9, feedback: 'Tốt' });
    expect(graded.status).toBe(200);

    const mine = await request(app).get('/api/submissions/me').set(auth(student.token));
    expect(mine.body.submissions[0].score).toBe(9);
    expect(mine.body.submissions[0].feedback).toBe('Tốt');

    const again = await request(app)
      .post(`/api/assignments/${assignmentId}/submissions`)
      .set(auth(student.token))
      .field('text', 'Nộp lại');
    expect(again.status).toBe(400);
  });

  test('API21: Sinh viên xem danh sách bài tập thấy điểm của mình; giảng viên xem được danh sách bài nộp', async () => {
    const list = await request(app).get(`/api/courses/${courseId}/assignments`).set(auth(student.token));
    expect(list.status).toBe(200);
    expect(list.body.assignments[0].mySubmission.score).toBe(9);

    const subs = await request(app).get(`/api/assignments/${assignmentId}/submissions`).set(auth(teacher.token));
    expect(subs.status).toBe(200);
    expect(subs.body.submissions).toHaveLength(1);
    expect(subs.body.submissions[0].student.name).toBe('Sinh viên Test');
  });

  test('API22: Giảng viên sửa bài tập; thang điểm không hợp lệ bị từ chối (400)', async () => {
    const ok = await request(app)
      .put(`/api/assignments/${assignmentId}`)
      .set(auth(teacher.token))
      .send({ title: 'Bài tập 1 (đã sửa)' });
    expect(ok.status).toBe(200);
    expect(ok.body.assignment.title).toBe('Bài tập 1 (đã sửa)');

    // đã có bài chấm 9 điểm nên không được hạ thang xuống 5
    const bad = await request(app)
      .put(`/api/assignments/${assignmentId}`)
      .set(auth(teacher.token))
      .send({ maxScore: 5 });
    expect(bad.status).toBe(400);
  });
});

describe('Bảng điều khiển', () => {
  test('API23: Sinh viên: bài đã nộp không còn trong việc cần làm, điểm mới hiện ở mục điểm', async () => {
    const created = await request(app)
      .post(`/api/courses/${courseId}/assignments`)
      .set(auth(teacher.token))
      .send({ title: 'Bài tập 2', dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString() });
    expect(created.status).toBe(201);
    assignment2Id = created.body.assignment._id;

    const res = await request(app).get('/api/dashboard').set(auth(student.token));
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('student');

    const todoIds = res.body.todo.map((t) => t._id);
    expect(todoIds).toContain(assignment2Id);
    expect(todoIds).not.toContain(assignmentId);
    expect(res.body.stats.unsubmitted).toBe(res.body.todo.length);
    expect(res.body.todo.find((t) => t._id === assignment2Id).overdue).toBe(false);

    expect(res.body.recentGrades.map((g) => g.score)).toContain(9);
    expect(res.body.stats.avgScore).toBe(9);
    expect(res.body.stats.courses).toBe(1);
  });

  test('API24: Giảng viên: đếm đúng số bài đang chờ chấm', async () => {
    // sinh viên thứ hai ghi danh và nộp Bài tập 2, bài này chưa được chấm
    await request(app).post('/api/enrollments').set(auth(student2.token)).send({ courseId });
    const sub = await request(app)
      .post(`/api/assignments/${assignment2Id}/submissions`)
      .set(auth(student2.token))
      .field('text', 'Bài của sinh viên hai');
    expect(sub.status).toBe(201);

    const res = await request(app).get('/api/dashboard').set(auth(teacher.token));
    expect(res.status).toBe(200);

    // so với số đếm thật trong cơ sở dữ liệu, không dùng con số cố định
    const assignmentIds = (await Assignment.find({ course: courseId })).map((a) => a._id);
    const realPending = await Submission.countDocuments({ assignment: { $in: assignmentIds }, score: null });
    expect(realPending).toBeGreaterThanOrEqual(1);
    expect(res.body.stats.pending).toBe(realPending);
    expect(res.body.pending).toHaveLength(Math.min(10, realPending));
    expect(res.body.stats.enrollments).toBe(await Enrollment.countDocuments({ course: courseId }));
    expect(res.body.pending[0].student.name).toBe('Sinh viên Hai');
  });

  test('API25: Admin: có số liệu toàn hệ thống; chưa đăng nhập thì bị chặn (401)', async () => {
    const res = await request(app).get('/api/dashboard').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('admin');
    expect(res.body.stats.users).toBe(await User.countDocuments());
    const { admin, teacher: t, student: s } = res.body.stats.byRole;
    expect(admin + t + s).toBe(res.body.stats.users);
    expect(res.body.newestUsers.length).toBeLessThanOrEqual(5);

    const guest = await request(app).get('/api/dashboard');
    expect(guest.status).toBe(401);
  });
});

describe('Quản trị', () => {
  test('API26: Admin quản lý danh mục; không xóa được danh mục đang có khóa học', async () => {
    const created = await request(app).post('/api/categories').set(auth(adminToken)).send({ name: 'Lập trình' });
    expect(created.status).toBe(201);
    categoryId = created.body.category._id;

    await request(app).put(`/api/courses/${courseId}`).set(auth(teacher.token)).send({ category: categoryId });
    const blocked = await request(app).delete(`/api/categories/${categoryId}`).set(auth(adminToken));
    expect(blocked.status).toBe(409);
  });

  test('API27: Admin sửa, xóa danh mục chưa có khóa học; khách xem được danh sách danh mục', async () => {
    const created = await request(app).post('/api/categories').set(auth(adminToken)).send({ name: 'Tạm thời' });
    const tempId = created.body.category._id;

    const renamed = await request(app)
      .put(`/api/categories/${tempId}`)
      .set(auth(adminToken))
      .send({ name: 'Tạm thời 2' });
    expect(renamed.status).toBe(200);
    expect(renamed.body.category.name).toBe('Tạm thời 2');

    const removed = await request(app).delete(`/api/categories/${tempId}`).set(auth(adminToken));
    expect(removed.status).toBe(200);

    const guest = await request(app).get('/api/categories');
    expect(guest.status).toBe(200);
    expect(guest.body.categories.map((c) => c.name)).toContain('Lập trình');
  });

  test('API28: Tài khoản bị khóa không đăng nhập được và token cũ bị từ chối (403)', async () => {
    const locked = await request(app)
      .patch(`/api/users/${student.user._id}/lock`)
      .set(auth(adminToken))
      .send({ isLocked: true });
    expect(locked.body.user.isLocked).toBe(true);

    const login = await request(app).post('/api/auth/login').send({ email: 'sv@test.vn', password: '123456' });
    expect(login.status).toBe(403);

    const oldToken = await request(app).get('/api/auth/me').set(auth(student.token));
    expect(oldToken.status).toBe(403);
  });

  test('API29: Xóa khóa học xóa luôn bài tập và lượt ghi danh', async () => {
    const res = await request(app).delete(`/api/courses/${courseId}`).set(auth(adminToken));
    expect(res.status).toBe(200);

    const assignment = await request(app).get(`/api/assignments/${assignmentId}`).set(auth(teacher.token));
    expect(assignment.status).toBe(404);
    expect(await Assignment.countDocuments({ course: courseId })).toBe(0);
    expect(await Enrollment.countDocuments({ course: courseId })).toBe(0);
  });
});
