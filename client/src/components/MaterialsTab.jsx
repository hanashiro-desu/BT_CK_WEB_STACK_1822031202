import { useCallback, useEffect, useState } from 'react';
import { BookOpenText, CirclePlay, Download, FileText, Plus, Trash2 } from 'lucide-react';
import api, { errMsg, fileHref } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, FileInput, Modal, ProgressBar, Spinner } from './ui.jsx';

const TYPE = {
  pdf: { label: 'PDF', color: 'red', icon: FileText, tile: 'bg-red-500/10 text-red-300' },
  video: { label: 'Video', color: 'sky', icon: CirclePlay, tile: 'bg-sky-500/10 text-sky-300' },
  reading: { label: 'Bài đọc', color: 'green', icon: BookOpenText, tile: 'bg-emerald-500/10 text-emerald-300' },
};

// đổi link youtube sang link embed để xem ngay trên trang
const youtubeEmbed = (url) => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

function MaterialForm({ courseId, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ title: '', type: 'pdf', url: '', content: '' });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      if (form.type === 'pdf' && file) body.append('file', file);
      await api.post(`/courses/${courseId}/materials`, body);
      toast.success('Đã thêm tài liệu');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <Modal title="Thêm tài liệu" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="m-title" className="label">Tiêu đề</label>
          <input id="m-title" name="title" required maxLength={150} className="input" value={form.title} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="m-type" className="label">Loại tài liệu</label>
          <select id="m-type" name="type" className="input" value={form.type} onChange={onChange}>
            <option value="pdf">File PDF</option>
            <option value="video">Link video</option>
            <option value="reading">Bài đọc</option>
          </select>
        </div>
        {form.type === 'pdf' && (
          <div>
            <label htmlFor="m-file" className="label">Chọn file PDF (tối đa 20MB)</label>
            <FileInput id="m-file" accept="application/pdf,.pdf" required file={file} onChange={setFile} />
          </div>
        )}
        {form.type === 'video' && (
          <div>
            <label htmlFor="m-url" className="label">Đường dẫn video</label>
            <input id="m-url" name="url" type="url" required className="input" placeholder="https://www.youtube.com/watch?v=..." value={form.url} onChange={onChange} />
          </div>
        )}
        {form.type === 'reading' && (
          <div>
            <label htmlFor="m-content" className="label">Nội dung bài đọc</label>
            <textarea id="m-content" name="content" rows={8} required className="input" value={form.content} onChange={onChange} />
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Đang tải lên...' : 'Thêm'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function MaterialsTab({ courseId, access, onChanged, onProgress }) {
  const toast = useToast();
  const [materials, setMaterials] = useState(null);
  const [completed, setCompleted] = useState(new Set());
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(() => {
    api
      .get(`/courses/${courseId}/materials`)
      .then((res) => {
        setMaterials(res.data.materials);
        setCompleted(new Set(res.data.completedMaterials));
      })
      .catch((err) => {
        setMaterials([]);
        toast.error(errMsg(err));
      });
  }, [courseId, toast]);

  useEffect(load, [load]);

  const toggleDone = async (material, done) => {
    // đổi trên giao diện trước cho nhanh, API lỗi thì trả lại như cũ
    const previous = completed;
    const next = new Set(completed);
    if (done) next.add(material._id);
    else next.delete(material._id);
    setCompleted(next);
    try {
      const { data } = await api.patch(`/enrollments/${courseId}/progress`, { materialId: material._id, completed: done });
      setCompleted(new Set(data.completedMaterials));
    } catch (err) {
      setCompleted(previous);
      toast.error(errMsg(err));
    }
  };

  const remove = async (material) => {
    if (!window.confirm(`Xóa tài liệu "${material.title}"?`)) return;
    try {
      await api.delete(`/materials/${material._id}`);
      toast.success('Đã xóa tài liệu');
      load();
      onChanged();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const doneCount = (materials || []).filter((m) => completed.has(m._id)).length;
  const total = materials ? materials.length : 0;
  const progress = total ? Math.round((doneCount / total) * 100) : 0;

  // báo số bài đã học lên trang khóa học để vòng tròn tiến độ đổi ngay
  useEffect(() => {
    if (materials !== null && onProgress) onProgress({ done: doneCount, total });
  }, [materials, doneCount, total, onProgress]);

  if (materials === null) return <Spinner />;

  return (
    <div className="space-y-4">
      {access.isEnrolled && materials.length > 0 && (
        <div className="card p-4">
          <p className="mb-2 text-sm font-medium text-slate-700">
            Tiến độ học tập: đã hoàn thành {doneCount}/{materials.length} bài học
          </p>
          <ProgressBar value={progress} />
        </div>
      )}

      {access.canManage && (
        <div className="flex justify-end">
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} aria-hidden="true" />
            Thêm tài liệu
          </button>
        </div>
      )}

      {materials.length === 0 ? (
        <Empty title="Chưa có tài liệu nào">
          {access.canManage ? 'Hãy thêm file PDF, link video hoặc bài đọc cho lớp học.' : 'Giảng viên chưa đăng tải tài liệu.'}
        </Empty>
      ) : (
        <ul className="stagger space-y-3">
          {materials.map((m, index) => {
            const embed = m.type === 'video' ? youtubeEmbed(m.url) : null;
            const expanded = openId === m._id;
            const TypeIcon = TYPE[m.type].icon;
            return (
              <li key={m._id} className="card p-4 transition hover:shadow-md">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TYPE[m.type].tile}`}>
                    <TypeIcon size={22} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">
                      <span className="mr-1.5 text-slate-400">{index + 1}.</span>
                      {m.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge color={TYPE[m.type].color}>{TYPE[m.type].label}</Badge>
                      {m.type === 'pdf' && <span className="truncate">{m.fileName}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {m.type === 'pdf' && (
                      <a href={fileHref(m.fileUrl)} download={m.fileName} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                        <Download size={14} aria-hidden="true" />
                        Tải xuống
                      </a>
                    )}
                    {m.type === 'video' && (
                      <>
                        {embed && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenId(expanded ? null : m._id)}>
                            {expanded ? 'Ẩn video' : 'Xem tại đây'}
                          </button>
                        )}
                        <a href={m.url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Mở link</a>
                      </>
                    )}
                    {m.type === 'reading' && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenId(expanded ? null : m._id)}>
                        {expanded ? 'Thu gọn' : 'Đọc bài'}
                      </button>
                    )}
                    {access.canManage && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(m)}>
                        <Trash2 size={14} aria-hidden="true" />
                        Xóa
                      </button>
                    )}
                    {access.isEnrolled && (
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-teal-600"
                          checked={completed.has(m._id)}
                          onChange={(e) => toggleDone(m, e.target.checked)}
                        />
                        Đã học
                      </label>
                    )}
                  </div>
                </div>

                {expanded && m.type === 'reading' && (
                  <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                    {m.content}
                  </div>
                )}
                {expanded && embed && (
                  <div className="mt-4 aspect-video overflow-hidden rounded-lg bg-black">
                    <iframe src={embed} title={m.title} className="h-full w-full" allowFullScreen />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {adding && (
        <MaterialForm
          courseId={courseId}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            load();
            onChanged();
          }}
        />
      )}
    </div>
  );
}
