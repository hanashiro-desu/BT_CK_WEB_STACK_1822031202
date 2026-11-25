import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { Empty, PageHeader, ProgressBar, Spinner } from '../components/ui.jsx';

export default function MyCourses() {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState(null);

  useEffect(() => {
    api
      .get('/enrollments/me')
      .then((res) => setEnrollments(res.data.enrollments))
      .catch((err) => {
        setEnrollments([]);
        toast.error(errMsg(err));
      });
  }, [toast]);

  if (enrollments === null) return <Spinner />;

  const average = enrollments.length
    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
    : 0;

  return (
    <>
      <PageHeader
        title="Lớp của tôi"
        subtitle={`Bạn đang tham gia ${enrollments.length} khóa học · Tiến độ trung bình ${average}%`}
        action={<Link to="/courses" className="btn btn-primary">Tìm thêm khóa học</Link>}
      />

      {enrollments.length === 0 ? (
        <Empty title="Bạn chưa ghi danh khóa học nào">Vào mục “Khóa học” để tìm và ghi danh lớp học đầu tiên.</Empty>
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <CourseCard
              key={e._id}
              course={e.course}
              footer={<Link to={`/courses/${e.course._id}`} className="btn btn-primary btn-sm">Tiếp tục học</Link>}
            >
              <div className="mt-4">
                <p className="mb-1 text-xs text-slate-500">
                  Tiến độ: {e.completedCount}/{e.totalMaterials} bài học
                </p>
                <ProgressBar value={e.progress} />
              </div>
            </CourseCard>
          ))}
        </div>
      )}
    </>
  );
}
