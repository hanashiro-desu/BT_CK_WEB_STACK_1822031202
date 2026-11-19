import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-bold text-teal-300">404</p>
      <p className="mt-3 text-slate-600">Trang bạn tìm không tồn tại.</p>
      <Link to="/courses" className="btn btn-primary mt-6">Về trang khóa học</Link>
    </div>
  );
}
