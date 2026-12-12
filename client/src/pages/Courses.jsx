import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Search, Sparkles } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { Badge, Empty, Spinner } from '../components/ui.jsx';

export default function Courses() {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState(null);
  const [categories, setCategories] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  // từ khóa có thể đến từ ô tìm kiếm trên thanh trên cùng (?q=)
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const setQ = (value) => setSearchParams(value ? { q: value } : {}, { replace: true });
  const [category, setCategory] = useState('');
  const [busyId, setBusyId] = useState(null);

  const isStudent = user?.role === 'student';

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isStudent) return;
    api
      .get('/enrollments/me')
      .then((res) => setEnrolledIds(new Set(res.data.enrollments.map((e) => e.course._id))))
      .catch(() => {});
  }, [isStudent]);

  // gõ tìm kiếm thì đợi 250ms mới gọi API cho đỡ gọi liên tục
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      api
        .get('/courses', { params: { q, category } })
        .then((res) => !cancelled && setCourses(res.data.courses))
        .catch((err) => {
          if (cancelled) return;
          setCourses([]);
          toast.error(errMsg(err));
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, category, toast]);

  const enroll = async (course) => {
    setBusyId(course._id);
    try {
      await api.post('/enrollments', { courseId: course._id });
      setEnrolledIds((ids) => new Set(ids).add(course._id));
      setCourses((list) => list.map((c) => (c._id === course._id ? { ...c, studentCount: c.studentCount + 1 } : c)));
      toast.success(`Đã ghi danh "${course.title}"`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <section className="relative mb-8 overflow-hidden rounded-3xl animate-gradient bg-gradient-to-br from-teal-600 via-cyan-600 to-sky-600 bg-[length:200%_200%] px-6 py-10 text-white shadow-xl shadow-teal-600/20 sm:px-10 sm:py-12">
        <span className="absolute -top-24 -right-16 h-72 w-72 animate-float rounded-full bg-white/10" aria-hidden="true" />
        <span className="absolute right-40 -bottom-28 h-64 w-64 animate-float rounded-full bg-white/10 [animation-delay:-4s]" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles size={14} aria-hidden="true" />
            Nền tảng lớp học trực tuyến
          </span>
          <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {user ? `Xin chào, ${user.name}!` : 'Học mọi lúc, mọi nơi cùng EduClass'}
          </h1>
          <p className="mt-2 text-sm text-teal-100 sm:text-base">
            Khám phá các khóa học đang mở, ghi danh và theo dõi tiến độ học tập của bạn.
          </p>
          <div className="relative mt-6 max-w-xl">
            <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              className="w-full rounded-2xl border-0 bg-surface py-3.5 pr-4 pl-11 text-sm text-slate-800 shadow-lg placeholder:text-slate-400 focus:ring-4 focus:ring-white/40 focus:outline-none"
              placeholder="Tìm theo tên khóa học..."
              aria-label="Tìm khóa học"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Khóa học đang mở</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {courses === null ? 'Đang tải...' : `${courses.length} khóa học phù hợp`}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Lọc theo danh mục">
        {[{ _id: '', name: 'Tất cả' }, ...categories].map((c) => (
          <button
            key={c._id}
            type="button"
            aria-pressed={category === c._id}
            onClick={() => setCategory(c._id)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === c._id
                ? 'bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-lg shadow-teal-500/30'
                : 'border border-slate-300/60 bg-white/5 text-slate-600 hover:border-teal-400/50 hover:bg-white/10 hover:text-slate-900'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {courses === null ? (
        <Spinner />
      ) : courses.length === 0 ? (
        <Empty title="Không tìm thấy khóa học nào">Hãy thử từ khóa hoặc danh mục khác.</Empty>
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const enrolled = enrolledIds.has(course._id);
            return (
              <CourseCard
                key={course._id}
                course={course}
                footer={
                  !user ? (
                    <Link to="/login" className="btn btn-outline btn-sm">Đăng nhập để ghi danh</Link>
                  ) : isStudent && !enrolled ? (
                    <button type="button" className="btn btn-primary btn-sm" disabled={busyId === course._id} onClick={() => enroll(course)}>
                      {busyId === course._id ? 'Đang ghi danh...' : 'Ghi danh'}
                    </button>
                  ) : (
                    <>
                      {enrolled && (
                        <Badge color="green">
                          <Check size={12} className="mr-1" aria-hidden="true" />
                          Đã ghi danh
                        </Badge>
                      )}
                      <Link to={`/courses/${course._id}`} className="btn btn-outline btn-sm">
                        {enrolled ? 'Vào lớp' : 'Xem chi tiết'}
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </>
  );
}
