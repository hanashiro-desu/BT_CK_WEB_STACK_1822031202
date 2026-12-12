import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg, fileHref } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { StudentStatus } from '../components/AssignmentsTab.jsx';
import { Badge, DueBadge, Empty, FileInput, Spinner, formatDateTime } from '../components/ui.jsx';

function FileLink({ submission }) {
  if (!submission.fileUrl) return null;
  return (
    <a href={fileHref(submission.fileUrl)} download={submission.fileName} target="_blank" rel="noreferrer" className="text-sm font-medium text-teal-300 hover:underline">
      Tệp đính kèm: {submission.fileName}
    </a>
  );
}

// phần của sinh viên: nộp bài, xem điểm
function StudentPanel({ assignment, submission, onSubmitted }) {
  const toast = useToast();
  const [text, setText] = useState(submission?.text || '');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const graded = submission?.score != null;

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      body.append('text', text);
      if (file) body.append('file', file);
      await api.post(`/assignments/${assignment._id}/submissions`, body);
      toast.success('Nộp bài thành công');
      setFile(null);
      e.target.reset();
      onSubmitted();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Bài làm của bạn</h2>
        <StudentStatus assignment={assignment} submission={submission} />
      </div>

      {graded && (
        <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-sm text-emerald-300">Kết quả</p>
          <p className="text-3xl font-bold text-emerald-300">
            {submission.score}
            <span className="text-lg font-medium text-emerald-300">/{assignment.maxScore}</span>
          </p>
          {submission.feedback && (
            <p className="mt-2 text-sm text-slate-700">
              <span className="font-medium">Nhận xét của giảng viên:</span> {submission.feedback}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">Chấm lúc {formatDateTime(submission.gradedAt)}</p>
        </div>
      )}

      {submission && (
        <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Đã nộp lúc {formatDateTime(submission.submittedAt)}</p>
          {submission.text && <p className="text-sm whitespace-pre-line text-slate-700">{submission.text}</p>}
          <FileLink submission={submission} />
        </div>
      )}

      {!graded && (
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="s-text" className="label">{submission ? 'Cập nhật nội dung bài làm' : 'Nội dung bài làm'}</label>
            <textarea id="s-text" rows={6} className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập câu trả lời hoặc ghi chú cho giảng viên..." />
          </div>
          <div>
            <label htmlFor="s-file" className="label">Tệp đính kèm (PDF, Word, ZIP, ảnh... tối đa 20MB)</label>
            <FileInput id="s-file" file={file} onChange={setFile} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Đang nộp...' : submission ? 'Nộp lại' : 'Nộp bài'}
          </button>
        </form>
      )}
    </section>
  );
}

// 1 dòng chấm điểm bên giảng viên
function GradeRow({ submission, assignment, onGraded }) {
  const toast = useToast();
  const [score, setScore] = useState(submission.score ?? '');
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [saving, setSaving] = useState(false);
  const late = assignment.dueDate && new Date(submission.submittedAt) > new Date(assignment.dueDate);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/submissions/${submission._id}/grade`, { score, feedback });
      toast.success(`Đã chấm điểm cho ${submission.student?.name}`);
      onGraded();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium text-slate-800">{submission.student?.name || 'Tài khoản đã xóa'}</p>
          <p className="text-xs text-slate-500">
            {submission.student?.email} · Nộp lúc {formatDateTime(submission.submittedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          {late && <Badge color="red">Nộp trễ</Badge>}
          {submission.score != null ? <Badge color="green">Đã chấm</Badge> : <Badge color="amber">Chưa chấm</Badge>}
        </div>
      </div>

      <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
        {submission.text ? (
          <p className="text-sm whitespace-pre-line text-slate-700">{submission.text}</p>
        ) : (
          <p className="text-sm text-slate-400 italic">Không có nội dung văn bản</p>
        )}
        <FileLink submission={submission} />
      </div>

      <form onSubmit={save} className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-32">
          <label htmlFor={`score-${submission._id}`} className="label">Điểm (/{assignment.maxScore})</label>
          <input id={`score-${submission._id}`} type="number" required min={0} max={assignment.maxScore} step="0.25" className="input" value={score} onChange={(e) => setScore(e.target.value)} />
        </div>
        <div className="flex-1">
          <label htmlFor={`fb-${submission._id}`} className="label">Nhận xét</label>
          <input id={`fb-${submission._id}`} className="input" maxLength={2000} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Nhận xét cho sinh viên (không bắt buộc)" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Đang lưu...' : submission.score != null ? 'Cập nhật điểm' : 'Lưu điểm'}
        </button>
      </form>
    </li>
  );
}

function TeacherPanel({ assignment }) {
  const toast = useToast();
  const [data, setData] = useState(null);

  const load = useCallback(() => {
    api
      .get(`/assignments/${assignment._id}/submissions`)
      .then((res) => setData(res.data))
      .catch((err) => {
        setData({ submissions: [], notSubmitted: [] });
        toast.error(errMsg(err));
      });
  }, [assignment._id, toast]);

  useEffect(load, [load]);

  if (!data) return <Spinner />;
  const gradedCount = data.submissions.filter((s) => s.score != null).length;

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-2 text-lg font-semibold">Bài nộp của sinh viên</h2>
        <Badge color="teal">{data.submissions.length} đã nộp</Badge>
        <Badge color="green">{gradedCount} đã chấm</Badge>
        <Badge color="gray">{data.notSubmitted.length} chưa nộp</Badge>
      </div>

      {data.submissions.length === 0 ? (
        <Empty title="Chưa có sinh viên nào nộp bài" />
      ) : (
        <ul className="stagger space-y-3">
          {data.submissions.map((s) => (
            <GradeRow key={s._id} submission={s} assignment={assignment} onGraded={load} />
          ))}
        </ul>
      )}

      {data.notSubmitted.length > 0 && (
        <div className="card mt-4 p-4">
          <p className="text-sm font-medium text-slate-700">Sinh viên chưa nộp bài</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {data.notSubmitted.map((s) => (
              <li key={s._id}><Badge color="gray">{s.name}</Badge></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function AssignmentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api
      .get(`/assignments/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  useEffect(load, [load]);

  if (error) return <Empty title="Không thể tải bài tập">{error}</Empty>;
  if (!data) return <Spinner />;

  const { assignment, course, canManage, mySubmission } = data;

  return (
    <div className="space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/courses" className="hover:text-teal-300">Khóa học</Link>
        <span className="mx-2">/</span>
        <Link to={`/courses/${course._id}`} className="hover:text-teal-300">{course.title}</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-700">{assignment.title}</span>
      </nav>

      <section className="card p-6">
        <h1 className="text-2xl font-bold text-slate-900">{assignment.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge color="gray">Hạn nộp: {assignment.dueDate ? formatDateTime(assignment.dueDate) : 'Không giới hạn'}</Badge>
          <Badge color="gray">Thang điểm: {assignment.maxScore}</Badge>
          {!canManage && !mySubmission && <DueBadge dueDate={assignment.dueDate} />}
        </div>
        <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-slate-700">
          {assignment.description || 'Không có mô tả.'}
        </p>
      </section>

      {canManage ? (
        <TeacherPanel assignment={assignment} />
      ) : (
        <StudentPanel key={mySubmission?.updatedAt || 'new'} assignment={assignment} submission={mySubmission} onSubmitted={load} />
      )}
    </div>
  );
}
