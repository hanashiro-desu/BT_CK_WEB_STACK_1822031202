import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ChevronRight, ClipboardList, Pencil, UserRound, Users } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import CourseFormModal from '../components/CourseFormModal.jsx';
import MaterialsTab from '../components/MaterialsTab.jsx';
import AssignmentsTab from '../components/AssignmentsTab.jsx';
import StudentsTab from '../components/StudentsTab.jsx';
import { Badge, CircleProgress, Empty, Spinner, coverGradient } from '../components/ui.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('materials');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  // số bài đã học / tổng số bài, do thẻ Bài học báo lên để vòng tròn đổi ngay mà không phải tải lại trang
  const [progress, setProgress] = useState(null);

  const load = useCallback(() => {
    api
      .get(`/courses/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  useEffect(load, [load]);

  if (error) return <Empty title="Không thể tải khóa học">{error}</Empty>;
  if (!data) return <Spinner />;

  const { course, access } = data;
  const isStudent = user.role === 'student';

  const enroll = async () => {
    setBusy(true);
    try {
      await api.post('/enrollments', { courseId: course._id });
      toast.success('Ghi danh thành công');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { key: 'materials', label: `Bài học (${course.materialCount})`, icon: BookOpen },
    { key: 'assignments', label: `Bài tập (${course.assignmentCount})`, icon: ClipboardList },
    ...(access.canManage ? [{ key: 'students', label: `Sinh viên (${course.studentCount})`, icon: Users }] : []),
  ];

  const percent = progress && progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <>
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-slate-500" aria-label="Đường dẫn">
        <Link to="/courses" className="hover:text-teal-300">Khóa học</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="font-medium text-slate-700">{course.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* cột trái: ảnh bìa theo màu danh mục và các thẻ nội dung */}
        <div className="min-w-0 lg:col-span-2">
          <section className="card mb-6 overflow-hidden">
            <div className={`relative overflow-hidden animate-gradient bg-gradient-to-br ${coverGradient(course.category?.name)} bg-[length:200%_200%] px-6 py-9 text-white sm:px-8`}>
              <span className="absolute -top-20 -right-10 h-60 w-60 rounded-full bg-white/10" aria-hidden="true" />
              <span className="absolute right-48 -bottom-24 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    {course.category?.name || 'Chưa phân loại'}
                  </span>
                  {course.status === 'closed' && <Badge color="amber">Đã đóng ghi danh</Badge>}
                </div>
                <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h1>
              </div>
            </div>
          </section>

          {!access.canView ? (
            <Empty title="Bạn chưa có quyền xem nội dung khóa học">
              {isStudent
                ? course.status === 'open'
                  ? 'Hãy ghi danh để truy cập bài học và bài tập.'
                  : 'Khóa học đã đóng ghi danh.'
                : 'Chỉ giảng viên phụ trách và sinh viên đã ghi danh mới xem được nội dung.'}
            </Empty>
          ) : (
            <>
              <div className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-surface p-1.5 shadow-sm" role="tablist">
                {tabs.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    onClick={() => setTab(key)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                      tab === key ? 'bg-teal-600 text-white shadow-md shadow-teal-600/25' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>

              {tab === 'materials' && <MaterialsTab courseId={course._id} access={access} onChanged={load} onProgress={setProgress} />}
              {tab === 'assignments' && <AssignmentsTab courseId={course._id} access={access} onChanged={load} />}
              {tab === 'students' && access.canManage && <StudentsTab courseId={course._id} />}
            </>
          )}
        </div>

        {/* cột phải: vòng tròn tiến độ, giới thiệu và thông tin khóa học */}
        <aside className="space-y-6 lg:col-span-1">
          {isStudent && access.isEnrolled && (
            <section className="card flex flex-col items-center p-6 text-center">
              <CircleProgress value={percent} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                {progress ? `Đã học ${progress.done}/${progress.total} bài` : 'Tiến độ học tập'}
              </p>
            </section>
          )}

          <section className="card p-6">
            <h2 className="font-semibold text-slate-900">Giới thiệu</h2>
            <p className="mt-2 text-sm whitespace-pre-line text-slate-600">{course.description || 'Chưa có mô tả.'}</p>

            <dl className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-4 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <UserRound size={16} className="text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Giảng viên</dt>
                <dd>Giảng viên: {course.teacher?.name}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Sinh viên</dt>
                <dd>{course.studentCount} sinh viên ghi danh</dd>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Bài học</dt>
                <dd>{course.materialCount} bài học · {course.assignmentCount} bài tập</dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
              {access.canManage && (
                <button type="button" className="btn btn-outline" onClick={() => setEditing(true)}>
                  <Pencil size={15} aria-hidden="true" />
                  Chỉnh sửa
                </button>
              )}
              {isStudent && !access.isEnrolled && course.status === 'open' && (
                <button type="button" className="btn btn-primary" onClick={enroll} disabled={busy}>Ghi danh ngay</button>
              )}
              {isStudent && access.isEnrolled && <Badge color="green">Đã ghi danh</Badge>}
            </div>
          </section>
        </aside>
      </div>

      {editing && (
        <CourseFormModal
          course={course}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            load();
          }}
        />
      )}
    </>
  );
}
