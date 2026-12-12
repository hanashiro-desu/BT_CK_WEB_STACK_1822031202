import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import CourseFormModal from '../components/CourseFormModal.jsx';
import { Badge, Empty, PageHeader, Spinner } from '../components/ui.jsx';

export default function Teaching() {
  const toast = useToast();
  const [courses, setCourses] = useState(null);
  const [editing, setEditing] = useState(undefined); // undefined: đóng, null: tạo mới, object: sửa

  const load = useCallback(() => {
    api
      .get('/courses/mine')
      .then((res) => setCourses(res.data.courses))
      .catch((err) => {
        setCourses([]);
        toast.error(errMsg(err));
      });
  }, [toast]);

  useEffect(load, [load]);

  const remove = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}"?\nToàn bộ tài liệu, bài tập và bài nộp sẽ bị xóa vĩnh viễn.`)) return;
    try {
      await api.delete(`/courses/${course._id}`);
      toast.success('Đã xóa khóa học');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (courses === null) return <Spinner />;

  return (
    <>
      <PageHeader
        title="Lớp giảng dạy"
        subtitle={`Bạn đang phụ trách ${courses.length} khóa học`}
        action={<button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>
            <Plus size={16} aria-hidden="true" />
            Tạo khóa học
          </button>
        }
      />

      {courses.length === 0 ? (
        <Empty title="Bạn chưa có khóa học nào">Nhấn “Tạo khóa học” để bắt đầu lớp học đầu tiên.</Empty>
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              footer={
                <>
                  <Link to={`/courses/${course._id}`} className="btn btn-primary btn-sm">Quản lý lớp</Link>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(course)}>Sửa</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(course)}>Xóa</button>
                </>
              }
            >
              {course.status === 'open' && (
                <div className="mt-3"><Badge color="green">Đang mở ghi danh</Badge></div>
              )}
            </CourseCard>
          ))}
        </div>
      )}

      {editing !== undefined && (
        <CourseFormModal
          course={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            load();
          }}
        />
      )}
    </>
  );
}
