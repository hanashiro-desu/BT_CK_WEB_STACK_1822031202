import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Avatar, Empty, ProgressBar, Spinner, formatDate } from './ui.jsx';

// tab sinh viên của lớp (giảng viên / admin xem)
export default function StudentsTab({ courseId }) {
  const toast = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get(`/courses/${courseId}/students`)
      .then((res) => setData(res.data))
      .catch((err) => {
        setData({ students: [], assignmentCount: 0 });
        toast.error(errMsg(err));
      });
  }, [courseId, toast]);

  if (!data) return <Spinner />;
  if (data.students.length === 0) return <Empty title="Chưa có sinh viên nào ghi danh" />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className="th">#</th>
            <th className="th">Sinh viên</th>
            <th className="th">Ngày ghi danh</th>
            <th className="th w-48">Tiến độ</th>
            <th className="th">Bài đã nộp</th>
            <th className="th">Điểm TB (thang 10)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.students.map((s, i) => (
            <tr key={s._id}>
              <td className="td text-slate-500">{i + 1}</td>
              <td className="td">
                <div className="flex items-center gap-3">
                  <Avatar name={s.name} />
                  <div>
                    <p className="font-medium text-slate-800">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </div>
                </div>
              </td>
              <td className="td">{formatDate(s.enrolledAt)}</td>
              <td className="td"><ProgressBar value={s.progress} /></td>
              <td className="td tabular-nums">{s.submittedCount}/{data.assignmentCount}</td>
              <td className="td font-medium tabular-nums">{s.averageScore ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
