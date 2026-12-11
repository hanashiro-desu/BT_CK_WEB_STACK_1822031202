import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import CourseFormModal from '../../components/CourseFormModal.jsx';
import { Badge, Empty, PageHeader, Spinner, formatDate } from '../../components/ui.jsx';

export default function AdminCourses() {
  const toast = useToast();
  const [courses, setCourses] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api
      .get('/courses/all')
      .then((res) => setCourses(res.data.courses))
      .catch((err) => {
        setCourses([]);
        toast.error(errMsg(err));
      });
  }, [toast]);

  useEffect(load, [load]);

  const remove = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}" cùng toàn bộ dữ liệu liên quan?`)) return;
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
      <PageHeader title="Quản lý khóa học" subtitle={`Toàn hệ thống hiện có ${courses.length} khóa học`} />

      {courses.length === 0 ? (
        <Empty title="Chưa có khóa học nào" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="th">Khóa học</th>
                <th className="th">Danh mục</th>
                <th className="th">Giảng viên</th>
                <th className="th">Sinh viên</th>
                <th className="th">Trạng thái</th>
                <th className="th">Ngày tạo</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c._id}>
                  <td className="td">
                    <Link to={`/courses/${c._id}`} className="font-medium text-teal-300 hover:underline">{c.title}</Link>
                  </td>
                  <td className="td">{c.category?.name || '—'}</td>
                  <td className="td">{c.teacher?.name || '—'}</td>
                  <td className="td tabular-nums">{c.studentCount}</td>
                  <td className="td">
                    {c.status === 'open' ? <Badge color="green">Đang mở</Badge> : <Badge color="amber">Đã đóng</Badge>}
                  </td>
                  <td className="td whitespace-nowrap">{formatDate(c.createdAt)}</td>
                  <td className="td">
                    <div className="flex justify-end gap-2">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(c)}>Sửa</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(c)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <CourseFormModal
          course={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}
