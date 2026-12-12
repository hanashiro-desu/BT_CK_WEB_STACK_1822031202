import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, CircleAlert, Presentation, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';

const ROLES = [
  { value: 'student', label: 'Sinh viên', hint: 'Ghi danh và học', icon: BookOpen },
  { value: 'teacher', label: 'Giảng viên', hint: 'Tạo và quản lý lớp', icon: Presentation },
];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    setSubmitting(true);
    try {
      const { confirm, ...payload } = form;
      const created = await register(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tạo tài khoản</h1>
      <p className="mt-1 text-sm text-slate-500">Tham gia EduClass để học tập và giảng dạy trực tuyến</p>

      {error && (
        <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="label">Họ và tên</label>
          <input id="name" name="name" required className="input" value={form.name} onChange={onChange} autoComplete="name" placeholder="Nguyễn Văn A" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required className="input" value={form.email} onChange={onChange} autoComplete="email" placeholder="ban@example.com" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">Mật khẩu</label>
            <input id="password" name="password" type="password" required minLength={6} className="input" value={form.password} onChange={onChange} autoComplete="new-password" placeholder="Tối thiểu 6 ký tự" />
          </div>
          <div>
            <label htmlFor="confirm" className="label">Xác nhận mật khẩu</label>
            <input id="confirm" name="confirm" type="password" required minLength={6} className="input" value={form.confirm} onChange={onChange} autoComplete="new-password" placeholder="Nhập lại mật khẩu" />
          </div>
        </div>
        <fieldset>
          <legend className="label">Bạn là</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map(({ value, label, hint, icon: Icon }) => {
              const active = form.role === value;
              return (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    active ? 'border-teal-500 bg-teal-500/10 ring-4 ring-teal-500/25' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input type="radio" name="role" value={value} checked={active} onChange={onChange} className="sr-only" />
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="leading-tight">
                    <span className={`block text-sm font-semibold ${active ? 'text-teal-300' : 'text-slate-700'}`}>{label}</span>
                    <span className="block text-xs text-slate-500">{hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting}>
          <UserPlus size={18} aria-hidden="true" />
          {submitting ? 'Đang xử lý...' : 'Đăng ký'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-teal-300 hover:underline">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}
