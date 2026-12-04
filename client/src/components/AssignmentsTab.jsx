import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, DueBadge, Empty, Modal, Spinner, formatDateTime, toInputDateTime } from './ui.jsx';

function AssignmentForm({ courseId, assignment, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    title: assignment?.title || '',
    description: assignment?.description || '',
    dueDate: toInputDateTime(assignment?.dueDate),
    maxScore: assignment?.maxScore ?? 10,
  });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null };
    try {
      if (assignment) await api.put(`/assignments/${assignment._id}`, payload);
      else await api.post(`/courses/${courseId}/assignments`, payload);
      toast.success(assignment ? 'Đã cập nhật bài tập' : 'Đã tạo bài tập');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <Modal title={assignment ? 'Chỉnh sửa bài tập' : 'Tạo bài tập'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="a-title" className="label">Tiêu đề</label>
          <input id="a-title" name="title" required maxLength={150} className="input" value={form.title} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="a-desc" className="label">Yêu cầu / Mô tả</label>
          <textarea id="a-desc" name="description" rows={5} className="input" value={form.description} onChange={onChange} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="a-due" className="label">Hạn nộp</label>
            <input id="a-due" name="dueDate" type="datetime-local" className="input" value={form.dueDate} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="a-max" className="label">Điểm tối đa</label>
            <input id="a-max" name="maxScore" type="number" min={1} max={1000} required className="input" value={form.maxScore} onChange={onChange} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
        </div>
      </form>
    </Modal>
  );
}

// badge trạng thái bài tập bên phía sinh viên
export function StudentStatus({ assignment, submission }) {
  if (submission?.score != null) {
    return <Badge color="green">Điểm: {submission.score}/{assignment.maxScore}</Badge>;
  }
  if (submission) return <Badge color="teal">Đã nộp · chờ chấm</Badge>;
  if (assignment.dueDate && new Date(assignment.dueDate) < new Date()) return <Badge color="red">Quá hạn</Badge>;
  return <Badge color="amber">Chưa nộp</Badge>;
}

export default function AssignmentsTab({ courseId, access, onChanged }) {
  const toast = useToast();
  const [assignments, setAssignments] = useState(null);
  const [editing, setEditing] = useState(undefined);

  const load = useCallback(() => {
    api
      .get(`/courses/${courseId}/assignments`)
      .then((res) => setAssignments(res.data.assignments))
      .catch((err) => {
        setAssignments([]);
        toast.error(errMsg(err));
      });
  }, [courseId, toast]);

  useEffect(load, [load]);

  const remove = async (a) => {
    if (!window.confirm(`Xóa bài tập "${a.title}"? Mọi bài nộp sẽ bị xóa theo.`)) return;
    try {
      await api.delete(`/assignments/${a._id}`);
      toast.success('Đã xóa bài tập');
      load();
      onChanged();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (assignments === null) return <Spinner />;

  return (
    <div className="space-y-4">
      {access.canManage && (
        <div className="flex justify-end">
          <button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>
            <Plus size={16} aria-hidden="true" />
            Tạo bài tập
          </button>
        </div>
      )}

      {assignments.length === 0 ? (
        <Empty title="Chưa có bài tập nào">
          {access.canManage ? 'Tạo bài tập đầu tiên cho lớp học.' : 'Giảng viên chưa giao bài tập.'}
        </Empty>
      ) : (
        <ul className="stagger space-y-3">
          {assignments.map((a) => (
            <li key={a._id} className="card flex flex-col gap-3 p-4 transition hover:shadow-md sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Link to={`/assignments/${a._id}`} className="font-medium text-slate-800 hover:text-teal-300">
                  {a.title}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  Hạn nộp: {a.dueDate ? formatDateTime(a.dueDate) : 'Không giới hạn'} · Thang điểm {a.maxScore}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {access.canManage ? (
                  <>
                    <Badge color="teal">{a.submittedCount} bài nộp</Badge>
                    <Badge color="green">{a.gradedCount} đã chấm</Badge>
                    <Link to={`/assignments/${a._id}`} className="btn btn-primary btn-sm">Chấm điểm</Link>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(a)}>Sửa</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(a)}>Xóa</button>
                  </>
                ) : (
                  <>
                    <StudentStatus assignment={a} submission={a.mySubmission} />
                    {!a.mySubmission && <DueBadge dueDate={a.dueDate} />}
                    <Link to={`/assignments/${a._id}`} className="btn btn-primary btn-sm">
                      {a.mySubmission ? 'Xem bài nộp' : 'Nộp bài'}
                    </Link>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing !== undefined && (
        <AssignmentForm
          courseId={courseId}
          assignment={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            load();
            onChanged();
          }}
        />
      )}
    </div>
  );
}
