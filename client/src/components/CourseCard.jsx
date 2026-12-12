import { Link } from 'react-router-dom';
import { BookOpen, Users } from 'lucide-react';
import { Avatar, Badge } from './ui.jsx';

const GRADIENTS = [
  'from-teal-500 to-cyan-600',
  'from-sky-500 to-cyan-500',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-600',
];

// mỗi danh mục 1 màu bìa, tính theo tên danh mục cho cố định
const gradientFor = (key = '') =>
  GRADIENTS[[...key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % GRADIENTS.length];

export default function CourseCard({ course, footer, children }) {
  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 ease-out hover:-translate-y-1.5 hover:border-teal-400/30 hover:shadow-2xl hover:shadow-teal-500/20">
      <Link
        to={`/courses/${course._id}`}
        className={`relative block h-28 overflow-hidden bg-gradient-to-br ${gradientFor(course.category?.name)} p-4`}
        aria-label={course.title}
      >
        <span className="absolute -top-8 -right-6 h-28 w-28 rounded-full bg-white/15 transition duration-700 group-hover:scale-125" aria-hidden="true" />
        <span className="absolute right-10 -bottom-10 h-24 w-24 rounded-full bg-white/10" aria-hidden="true" />
        <BookOpen size={44} className="absolute right-4 bottom-3 text-white/35 transition duration-500 group-hover:scale-125 group-hover:-rotate-6" aria-hidden="true" />
        <span className="relative inline-flex rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white uppercase backdrop-blur">
          {course.category?.name || 'Chưa phân loại'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base leading-snug font-semibold text-slate-900">
          <Link to={`/courses/${course._id}`} className="hover:text-teal-300">{course.title}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{course.description || 'Chưa có mô tả.'}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          {course.teacher?.name && (
            <span className="flex items-center gap-1.5">
              <Avatar name={course.teacher.name} size="sm" />
              {course.teacher.name}
            </span>
          )}
          {course.studentCount !== undefined && (
            <span className="flex items-center gap-1.5">
              <Users size={14} aria-hidden="true" />
              {course.studentCount} sinh viên
            </span>
          )}
          {course.status === 'closed' && <Badge color="amber">Đã đóng</Badge>}
        </div>

        {children}
        {footer && <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">{footer}</div>}
      </div>
    </article>
  );
}
