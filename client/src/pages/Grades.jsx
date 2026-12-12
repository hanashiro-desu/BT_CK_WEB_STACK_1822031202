import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CircleCheckBig, FileCheck2 } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, PageHeader, Spinner, StatCard, formatDateTime } from '../components/ui.jsx';

export default function Grades() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState(null);

  useEffect(() => {
    api
      .get('/submissions/me')
      .then((res) => setSubmissions(res.data.submissions))
      .catch((err) => {
        setSubmissions([]);
        toast.error(errMsg(err));
      });
  }, [toast]);

  if (submissions === null) return <Spinner />;

  const graded = submissions.filter((s) => s.score != null);
  // điểm TB quy về thang 10
  const average = graded.length
    ? (graded.reduce((sum, s) => sum + (s.score / s.assignment.maxScore) * 10, 0) / graded.length).toFixed(2)
    : null;

  return (
    <>
      <PageHeader title="Bảng điểm" subtitle="Kết quả các bài tập bạn đã nộp" />

      <div className="stagger mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={FileCheck2} tone="teal" label="Bài đã nộp" value={submissions.length} />
        <StatCard icon={CircleCheckBig} tone="emerald" label="Đã có điểm" value={graded.length} />
        <StatCard icon={Award} tone="amber" label="Điểm trung bình (thang 10)" value={average ?? '—'} />
      </div>

      {submissions.length === 0 ? (
        <Empty title="Bạn chưa nộp bài tập nào" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="th">Bài tập</th>
                <th className="th">Khóa học</th>
                <th className="th">Ngày nộp</th>
                <th className="th">Điểm</th>
                <th className="th">Nhận xét</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((s) => (
                <tr key={s._id}>
                  <td className="td">
                    <Link to={`/assignments/${s.assignment._id}`} className="font-medium text-teal-300 hover:underline">
                      {s.assignment.title}
                    </Link>
                  </td>
                  <td className="td">{s.assignment.course.title}</td>
                  <td className="td whitespace-nowrap">{formatDateTime(s.submittedAt)}</td>
                  <td className="td">
                    {s.score != null ? (
                      <Badge color="green">{s.score}/{s.assignment.maxScore}</Badge>
                    ) : (
                      <Badge color="amber">Chờ chấm</Badge>
                    )}
                  </td>
                  <td className="td text-slate-600">{s.feedback || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
