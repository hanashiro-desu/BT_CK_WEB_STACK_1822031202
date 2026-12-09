import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Empty, Modal, PageHeader, Spinner } from '../../components/ui.jsx';

function CategoryForm({ category, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: category?.name || '', description: category?.description || '' });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (category) await api.put(`/categories/${category._id}`, form);
      else await api.post('/categories', form);
      toast.success(category ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <Modal title={category ? 'Chỉnh sửa danh mục' : 'Thêm danh mục'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="cat-name" className="label">Tên danh mục</label>
          <input id="cat-name" name="name" required maxLength={80} className="input" value={form.name} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="cat-desc" className="label">Mô tả</label>
          <textarea id="cat-desc" name="description" rows={3} maxLength={300} className="input" value={form.description} onChange={onChange} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState(null);
  const [editing, setEditing] = useState(undefined);

  const load = useCallback(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch((err) => {
        setCategories([]);
        toast.error(errMsg(err));
      });
  }, [toast]);

  useEffect(load, [load]);

  const remove = async (c) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      toast.success('Đã xóa danh mục');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (categories === null) return <Spinner />;

  return (
    <>
      <PageHeader
        title="Danh mục khóa học"
        subtitle="Quản lý các danh mục dùng để phân loại khóa học trên toàn hệ thống"
        action={<button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>
            <Plus size={16} aria-hidden="true" />
            Thêm danh mục
          </button>
        }
      />

      {categories.length === 0 ? (
        <Empty title="Chưa có danh mục nào" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="th">Tên danh mục</th>
                <th className="th">Mô tả</th>
                <th className="th">Số khóa học</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="td font-medium text-slate-800">{c.name}</td>
                  <td className="td text-slate-600">{c.description || '—'}</td>
                  <td className="td tabular-nums">{c.courseCount}</td>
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

      {editing !== undefined && (
        <CategoryForm
          category={editing}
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
