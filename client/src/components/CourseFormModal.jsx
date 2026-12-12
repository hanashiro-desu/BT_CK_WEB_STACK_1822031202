import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Modal } from './ui.jsx';

// form thêm / sửa khóa học, giảng viên với admin dùng chung
export default function CourseFormModal({ course, onClose, onSaved }) {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: course?.title || '',
    description: course?.description || '',
    category: course?.category?._id || '',
    status: course?.status || 'open',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (course) await api.put(`/courses/${course._id}`, form);
      else await api.post('/courses', form);
      toast.success(course ? 'Đã cập nhật khóa học' : 'Đã tạo khóa học');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <Modal title={course ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="c-title" className="label">Tên khóa học</label>
          <input id="c-title" name="title" required maxLength={150} className="input" value={form.title} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="c-desc" className="label">Mô tả</label>
          <textarea id="c-desc" name="description" rows={4} maxLength={2000} className="input" value={form.description} onChange={onChange} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-cat" className="label">Danh mục</label>
            <select id="c-cat" name="category" className="input" value={form.category} onChange={onChange}>
              <option value="">— Chưa phân loại —</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="c-status" className="label">Trạng thái</label>
            <select id="c-status" name="status" className="input" value={form.status} onChange={onChange}>
              <option value="open">Đang mở ghi danh</option>
              <option value="closed">Đã đóng</option>
            </select>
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
