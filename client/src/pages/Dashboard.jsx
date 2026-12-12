import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  Hourglass,
  Lock,
  Star,
  UserPlus,
  Users,
} from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Avatar,
  Badge,
  DueBadge,
  Empty,
  PageHeader,
  ProgressBar,
  ROLE_COLOR,
  ROLE_LABEL,
  Spinner,
  StatCard,
  formatDate,
  formatDateTime,
  greeting,
} from '../components/ui.jsx';

// khung danh sách dùng chung trong bảng điều khiển
function Panel({ title, action, children }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function PanelEmpty({ children }) {
  return <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">{children}</p>;
}

function StudentDashboard({ data }) {
  const { stats, todo, recentGrades } = data;
  const [enrollments, setEnrollments] = useState(null);

  // khung "Khóa học của tôi" dùng lại API có sẵn vì API này đã trả đúng dữ liệu cần dùng
  useEffect(() => {
    api
      .get('/enrollments/me')
      .then((res) => setEnrollments(res.data.enrollments))
      .catch(() => setEnrollments([]));
  }, []);

  return (
    <>
      <div className="stagger mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="Khóa học đang học" value={stats.courses} tone="teal" />
        <StatCard icon={CircleCheck} label="Tiến độ trung bình" value={`${stats.avgProgress}%`} tone="emerald" />
        <StatCard icon={Hourglass} label="Bài chưa nộp" value={stats.unsubmitted} tone="amber" />
        <StatCard icon={Star} label="Điểm trung bình (thang 10)" value={stats.avgScore ?? '—'} tone="sky" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Việc cần làm">
          {todo.length === 0 ? (
            <PanelEmpty>Bạn đã nộp hết bài tập. Tuyệt vời!</PanelEmpty>
          ) : (
            <ul className="space-y-2">
              {todo.map((t) => (
                <li key={t._id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-slate-100/40 p-3">
                  <div className="min-w-0 flex-1">
                    <Link to={`/assignments/${t._id}`} className="block truncate font-medium text-slate-800 hover:text-teal-300">
                      {t.title}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {t.course?.title} · Hạn: {t.dueDate ? formatDateTime(t.dueDate) : 'Không giới hạn'}
                    </p>
                  </div>
                  <DueBadge dueDate={t.dueDate} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Khóa học của tôi" action={<Link to="/my-courses" className="text-sm text-teal-300 hover:underline">Xem tất cả</Link>}>
          {enrollments === null ? (
            <Spinner />
          ) : enrollments.length === 0 ? (
            <PanelEmpty>
              Bạn chưa ghi danh khóa học nào. <Link to="/courses" className="text-teal-300 hover:underline">Khám phá khóa học</Link>
            </PanelEmpty>
          ) : (
            <ul className="space-y-4">
              {enrollments.slice(0, 4).map((e) => (
                <li key={e._id}>
                  <Link to={`/courses/${e.course._id}`} className="mb-1.5 block truncate text-sm font-medium text-slate-800 hover:text-teal-300">
                    {e.course.title}
                  </Link>
                  <ProgressBar value={e.progress} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Điểm mới nhất" action={<Link to="/grades" className="text-sm text-teal-300 hover:underline">Bảng điểm</Link>}>
            {recentGrades.length === 0 ? (
              <PanelEmpty>Chưa có bài nào được chấm.</PanelEmpty>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {recentGrades.map((g) => (
                  <li key={g._id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <Link to={`/assignments/${g.assignment._id}`} className="block truncate font-medium text-slate-800 hover:text-teal-300">
                        {g.assignment.title}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {g.course?.title} · Chấm lúc {formatDate(g.gradedAt)}
                      </p>
                    </div>
                    <Badge color="green">
                      {g.score}/{g.assignment.maxScore}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

function TeacherDashboard({ data }) {
  const { stats, pending } = data;
  return (
    <>
      <div className="stagger mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="Khóa học phụ trách" value={stats.courses} tone="teal" />
        <StatCard icon={Users} label="Lượt ghi danh" value={stats.enrollments} tone="sky" />
        <StatCard icon={ClipboardList} label="Bài tập đã giao" value={stats.assignments} tone="emerald" />
        <StatCard icon={Hourglass} label="Bài nộp chờ chấm" value={stats.pending} tone="amber" />
      </div>

      <Panel title="Bài nộp chờ chấm" action={<Link to="/teaching" className="text-sm text-teal-300 hover:underline">Lớp giảng dạy</Link>}>
        {pending.length === 0 ? (
          <PanelEmpty>Không còn bài nộp nào chờ chấm.</PanelEmpty>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {pending.map((s) => (
              <li key={s._id} className="flex items-center gap-3 py-3">
                <Avatar name={s.student?.name} />
                <div className="min-w-0 flex-1">
                  <Link to={`/assignments/${s.assignment._id}`} className="block truncate font-medium text-slate-800 hover:text-teal-300">
                    {s.student?.name} · {s.assignment.title}
                  </Link>
                  <p className="truncate text-xs text-slate-500">
                    {s.course?.title} · Nộp lúc {formatDateTime(s.submittedAt)}
                  </p>
                </div>
                <Link to={`/assignments/${s.assignment._id}`} className="btn btn-outline btn-sm">
                  <ClipboardCheck size={14} aria-hidden="true" />
                  Chấm
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function AdminDashboard({ data }) {
  const { stats, newestUsers } = data;
  return (
    <>
      <div className="stagger mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Người dùng" value={stats.users} tone="teal" />
        <StatCard icon={GraduationCap} label="Khóa học" value={stats.courses} tone="sky" />
        <StatCard icon={UserPlus} label="Lượt ghi danh" value={stats.enrollments} tone="emerald" />
        <StatCard icon={Lock} label="Tài khoản bị khóa" value={stats.locked} tone="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Người dùng theo vai trò">
          <ul className="space-y-3 text-sm">
            {['admin', 'teacher', 'student'].map((role) => (
              <li key={role} className="flex items-center justify-between">
                <Badge color={ROLE_COLOR[role]}>{ROLE_LABEL[role]}</Badge>
                <span className="font-semibold text-slate-900 tabular-nums">{stats.byRole[role] ?? 0}</span>
              </li>
            ))}
            <li className="flex items-center justify-between border-t border-white/[0.06] pt-3">
              <span className="flex items-center gap-2 text-slate-600">
                <FolderOpen size={16} aria-hidden="true" />
                Khóa học đang mở
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">{stats.openCourses}</span>
            </li>
          </ul>
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Tài khoản mới nhất" action={<Link to="/admin/users" className="text-sm text-teal-300 hover:underline">Quản lý</Link>}>
            <ul className="divide-y divide-white/[0.06]">
              {newestUsers.map((u) => (
                <li key={u._id} className="flex items-center gap-3 py-3">
                  <Avatar name={u.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{u.name}</p>
                    <p className="truncate text-xs text-slate-500">{u.email} · {formatDate(u.createdAt)}</p>
                  </div>
                  <Badge color={ROLE_COLOR[u.role]}>{ROLE_LABEL[u.role]}</Badge>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

// backend chọn bộ số liệu theo vai trò thì frontend cũng chọn giao diện theo vai trò
const VIEWS = { student: StudentDashboard, teacher: TeacherDashboard, admin: AdminDashboard };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  const View = VIEWS[user.role];

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name}!`} subtitle={`Bảng điều khiển · ${ROLE_LABEL[user.role]}`} />
      {error ? (
        <Empty title="Không thể tải bảng điều khiển">{error}</Empty>
      ) : !data ? (
        <Spinner />
      ) : (
        <View data={data} />
      )}
    </>
  );
}
