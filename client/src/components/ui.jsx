import { useEffect } from 'react';
import { Inbox, X } from 'lucide-react';

export function Spinner({ label = 'Đang tải...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="animate-fade-up rounded-2xl border border-dashed border-slate-300 bg-surface/50 px-6 py-14 text-center backdrop-blur">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Inbox size={24} aria-hidden="true" />
      </span>
      <p className="mt-3 font-semibold text-slate-700">{title}</p>
      {children && <p className="mt-1 text-sm text-slate-500">{children}</p>}
    </div>
  );
}

// avatar lấy chữ cái đầu của tên
export function Avatar({ name = '', size = 'md' }) {
  const initial = name.trim().split(/\s+/).pop()?.[0]?.toUpperCase() || '?';
  const sizes = { sm: 'h-6 w-6 text-[10px]', md: 'h-9 w-9 text-sm', lg: 'h-11 w-11 text-base' };
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-sky-500 font-semibold text-white ring-2 ring-white/10 ${sizes[size]}`} aria-hidden="true">
      {initial}
    </span>
  );
}

const STAT_TONES = {
  teal: 'bg-teal-500/10 text-teal-300',
  sky: 'bg-sky-500/10 text-sky-300',
  emerald: 'bg-emerald-500/10 text-emerald-300',
  amber: 'bg-amber-500/10 text-amber-300',
  rose: 'bg-rose-500/10 text-rose-300',
};

// thẻ thống kê nhỏ: icon + con số
export function StatCard({ icon: Icon, label, value, tone = 'teal' }) {
  return (
    <div className="card group flex items-center gap-4 p-4 transition duration-300 hover:-translate-y-1 hover:border-white/15">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 ${STAT_TONES[tone]}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-slate-500">{label}</p>
        <p className="text-2xl leading-tight font-bold text-slate-900 tabular-nums">{value}</p>
      </div>
    </div>
  );
}

const BADGE_COLORS = {
  gray: 'bg-white/10 text-slate-700 ring-1 ring-white/10',
  green: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25',
  red: 'bg-red-500/15 text-red-300 ring-1 ring-red-400/25',
  amber: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/25',
  teal: 'bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/25',
  sky: 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/25',
};

export function Badge({ color = 'gray', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${BADGE_COLORS[color]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full origin-left animate-grow rounded-full bg-gradient-to-r from-teal-400 via-cyan-400 to-sky-400 shadow-[0_0_12px_rgb(34_211_238/0.55)] transition-[width] duration-700 ease-out" style={{ width: `${value}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-medium text-slate-600 tabular-nums">{value}%</span>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex animate-fade-in items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:items-center" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card w-full max-w-lg animate-scale-in p-6 shadow-2xl shadow-black/50" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Đóng">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const ROLE_LABEL = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };
export const ROLE_COLOR = { admin: 'red', teacher: 'teal', student: 'sky' };

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '—');
export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';

// đổi Date sang chuỗi mà input datetime-local cần
export const toInputDateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

// nhãn thời gian còn lại tới hạn nộp, dùng chung cho bảng điều khiển, danh sách bài tập và trang chi tiết
// còn hơn 3 ngày: xanh ngọc, từ 3 ngày trở xuống: vàng, quá hạn: đỏ
export const dueInfo = (dueDate) => {
  if (!dueDate) return { text: 'Không có hạn', color: 'gray' };
  const diff = new Date(dueDate).getTime() - Date.now();
  if (diff < 0) return { text: 'Đã quá hạn', color: 'red' };
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return { text: `Còn ${Math.max(hours, 1)} giờ`, color: 'amber' };
  const days = Math.floor(hours / 24);
  return { text: `Còn ${days} ngày`, color: days <= 3 ? 'amber' : 'teal' };
};

export function DueBadge({ dueDate }) {
  const { text, color } = dueInfo(dueDate);
  return <Badge color={color}>{text}</Badge>;
}

// vòng tròn tiến độ vẽ bằng SVG
export function CircleProgress({ value = 0, size = 112, stroke = 10 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(value, 0), 100) / 100);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-slate-200" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-teal-400 transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="absolute text-xl font-bold text-slate-900 tabular-nums">{value}%</span>
    </div>
  );
}

// ảnh bìa khóa học đổi màu theo danh mục để phân biệt các nhóm lớp
const COVERS = [
  'from-teal-600 via-cyan-600 to-sky-600',
  'from-emerald-600 via-teal-600 to-cyan-600',
  'from-sky-600 via-blue-600 to-cyan-600',
  'from-cyan-600 via-sky-600 to-blue-600',
  'from-lime-600 via-emerald-600 to-teal-600',
  'from-blue-600 via-sky-600 to-teal-600',
];
export const coverGradient = (name = '') => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return COVERS[name ? hash % COVERS.length : 0];
};

export const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 11) return 'Chào buổi sáng';
  if (hour < 14) return 'Chào buổi trưa';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
};

// ô chọn tệp vẽ lại cho hợp giao diện tối, vẫn giữ thẻ input thật (chỉ ẩn đi) để biểu mẫu và trình đọc màn hình dùng bình thường
export function FileInput({ id, accept, required, file, onChange }) {
  return (
    <label htmlFor={id} className="input flex cursor-pointer items-center gap-3 focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-teal-500/25">
      <input id={id} type="file" accept={accept} required={required} className="sr-only" onChange={(e) => onChange(e.target.files[0] || null)} />
      <span className="btn btn-outline btn-sm pointer-events-none shrink-0">Chọn tệp</span>
      <span className="min-w-0 truncate text-slate-500">{file ? file.name : 'Chưa chọn tệp nào'}</span>
    </label>
  );
}
