import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CircleAlert, Lock, LogIn, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';

const HOME = '/dashboard';

const DEMO = [
  { label: 'Admin', email: 'quantri@classroom.vn', password: 'Admin@123' },
  { label: 'Giảng viên', email: 'gv.huy@classroom.vn', password: 'Teacher@123' },
  { label: 'Sinh viên', email: 'sv.bao@classroom.vn', password: 'Student@123' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={HOME} replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const logged = await login(form.email, form.password);
      navigate(location.state?.from || HOME, { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Đăng nhập</h1>
      <p className="mt-1 text-sm text-slate-500">Chào mừng bạn quay lại EduClass</p>

      {error && (
        <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <div className="relative">
            <Mail size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input id="email" name="email" type="email" required autoComplete="email" className="input pl-11" value={form.email} onChange={onChange} placeholder="ban@example.com" />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="label">Mật khẩu</label>
          <div className="relative">
            <Lock size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input id="password" name="password" type="password" required autoComplete="current-password" className="input pl-11" value={form.password} onChange={onChange} placeholder="Nhập mật khẩu" />
          </div>
        </div>
        <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting}>
          <LogIn size={18} aria-hidden="true" />
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-teal-300 hover:underline">Đăng ký ngay</Link>
      </p>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm">
        <p className="font-medium text-slate-700">
          Tài khoản mẫu (sau khi chạy <code className="rounded bg-surface px-1.5 py-0.5 text-xs ring-1 ring-slate-200">npm run seed</code>)
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" className="btn btn-outline btn-sm" onClick={() => setForm({ email: d.email, password: d.password })}>
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
