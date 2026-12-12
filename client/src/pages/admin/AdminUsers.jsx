import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Avatar, Badge, Empty, PageHeader, ROLE_COLOR, ROLE_LABEL, Spinner, formatDate } from '../../components/ui.jsx';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  const load = useCallback(() => {
    api
      .get('/users', { params: { q, role } })
      .then((res) => setUsers(res.data.users))
      .catch((err) => {
        setUsers([]);
        toast.error(errMsg(err));
      });
  }, [q, role, toast]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const toggleLock = async (u) => {
    const action = u.isLocked ? 'Mở khóa' : 'Khóa';
    if (!window.confirm(`${action} tài khoản "${u.name}"?`)) return;
    try {
      await api.patch(`/users/${u._id}/lock`, { isLocked: !u.isLocked });
      toast.success(`Đã ${action.toLowerCase()} tài khoản ${u.name}`);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      <PageHeader title="Quản lý người dùng" subtitle="Xem danh sách người dùng và khóa / mở khóa tài khoản trên hệ thống" />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input type="search" className="input sm:max-w-sm" placeholder="Tìm theo tên hoặc email..." aria-label="Tìm người dùng" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:max-w-xs" aria-label="Lọc theo vai trò" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tất cả vai trò</option>
          <option value="student">Sinh viên</option>
          <option value="teacher">Giảng viên</option>
          <option value="admin">Quản trị viên</option>
        </select>
      </div>

      {users === null ? (
        <Spinner />
      ) : users.length === 0 ? (
        <Empty title="Không tìm thấy người dùng" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="th">Người dùng</th>
                <th className="th">Vai trò</th>
                <th className="th">Ngày tạo</th>
                <th className="th">Trạng thái</th>
                <th className="th text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isMe = u._id === me._id;
                return (
                  <tr key={u._id}>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <p className="font-medium text-slate-800">
                            {u.name} {isMe && <span className="text-xs font-normal text-slate-400">(bạn)</span>}
                          </p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <Badge color={ROLE_COLOR[u.role]}>{ROLE_LABEL[u.role]}</Badge>
                    </td>
                    <td className="td whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="td">
                      {u.isLocked ? <Badge color="red">Đã khóa</Badge> : <Badge color="green">Hoạt động</Badge>}
                    </td>
                    <td className="td text-right">
                      {!isMe && (
                        <button type="button" className={`btn btn-sm ${u.isLocked ? 'btn-outline' : 'btn-danger'}`} onClick={() => toggleLock(u)}>
                          {u.isLocked ? 'Mở khóa' : 'Khóa'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
