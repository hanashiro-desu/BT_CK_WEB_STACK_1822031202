import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  FolderTree,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar, Badge, ROLE_COLOR, ROLE_LABEL } from './ui.jsx';

// menu bên trái chia nhóm theo vai trò
const MENU = {
  guest: [{ group: 'Khám phá', items: [{ to: '/courses', label: 'Khám phá khóa học', icon: LayoutGrid }] }],
  student: [
    { group: 'Tổng quan', items: [{ to: '/dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard }] },
    {
      group: 'Học tập',
      items: [
        { to: '/my-courses', label: 'Lớp của tôi', icon: BookOpen },
        { to: '/grades', label: 'Bảng điểm', icon: ClipboardList },
        { to: '/courses', label: 'Khám phá khóa học', icon: LayoutGrid },
      ],
    },
  ],
  teacher: [
    { group: 'Tổng quan', items: [{ to: '/dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard }] },
    {
      group: 'Giảng dạy',
      items: [
        { to: '/teaching', label: 'Lớp giảng dạy', icon: Presentation },
        { to: '/courses', label: 'Khám phá khóa học', icon: LayoutGrid },
      ],
    },
  ],
  admin: [
    { group: 'Tổng quan', items: [{ to: '/dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard }] },
    {
      group: 'Quản trị',
      items: [
        { to: '/admin/users', label: 'Người dùng', icon: Users },
        { to: '/admin/categories', label: 'Danh mục', icon: FolderTree },
        { to: '/admin/courses', label: 'Quản lý khóa học', icon: BookOpen },
        { to: '/courses', label: 'Khám phá khóa học', icon: LayoutGrid },
      ],
    },
  ],
};

const COLLAPSE_KEY = 'oc_sidebar_collapsed';

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
};

// tên trang hiện trên thanh trên cùng, lấy theo đường dẫn
const pageTitle = (pathname) => {
  if (pathname.startsWith('/dashboard')) return 'Bảng điều khiển';
  if (pathname.startsWith('/courses/')) return 'Chi tiết khóa học';
  if (pathname.startsWith('/courses')) return 'Khám phá khóa học';
  if (pathname.startsWith('/assignments')) return 'Bài tập';
  if (pathname.startsWith('/my-courses')) return 'Lớp của tôi';
  if (pathname.startsWith('/grades')) return 'Bảng điểm';
  if (pathname.startsWith('/teaching')) return 'Lớp giảng dạy';
  if (pathname.startsWith('/admin/users')) return 'Quản lý người dùng';
  if (pathname.startsWith('/admin/categories')) return 'Danh mục khóa học';
  if (pathname.startsWith('/admin/courses')) return 'Quản lý khóa học';
  if (pathname.startsWith('/login')) return 'Đăng nhập';
  if (pathname.startsWith('/register')) return 'Đăng ký';
  return 'EduClass';
};

function SidebarContent({ collapsed, user, onLogout }) {
  const groups = MENU[user?.role || 'guest'];
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${collapsed ? 'justify-center' : ''} ${
      isActive ? 'bg-teal-500/15 text-teal-200 shadow-inner shadow-teal-500/10' : 'text-slate-600 hover:bg-white/5 hover:text-slate-900'
    }`;

  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="group flex h-16 shrink-0 items-center gap-2.5 px-4 text-lg font-bold tracking-tight text-slate-900">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-sky-500 text-white shadow-lg shadow-teal-500/40 transition duration-300 group-hover:rotate-6 group-hover:scale-110">
          <GraduationCap size={20} aria-hidden="true" />
        </span>
        {!collapsed && (
          <span>
            Edu<span className="bg-gradient-to-r from-teal-300 to-sky-300 bg-clip-text text-transparent">Class</span>
          </span>
        )}
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Menu chính">
        {groups.map((g) => (
          <div key={g.group}>
            {!collapsed && <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{g.group}</p>}
            <div className="space-y-1">
              {g.items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={linkClass} title={collapsed ? label : undefined}>
                  <Icon size={18} className="shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* khung tài khoản ở cuối menu */}
      <div className="shrink-0 border-t border-white/[0.06] p-3">
        {user ? (
          <div className={`flex items-center gap-2.5 ${collapsed ? 'flex-col' : ''}`}>
            <Avatar name={user.name} />
            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
                <Badge color={ROLE_COLOR[user.role]}>{ROLE_LABEL[user.role]}</Badge>
              </div>
            )}
            <button type="button" onClick={onLogout} className="btn btn-outline btn-sm" aria-label="Đăng xuất" title="Đăng xuất">
              <LogOut size={14} aria-hidden="true" />
              {!collapsed && 'Đăng xuất'}
            </button>
          </div>
        ) : (
          !collapsed && (
            <div className="flex gap-2">
              <Link to="/login" className="btn btn-outline btn-sm flex-1">Đăng nhập</Link>
              <Link to="/register" className="btn btn-primary btn-sm flex-1">Đăng ký</Link>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawer, setDrawer] = useState(false);
  const [keyword, setKeyword] = useState('');

  // chuyển trang thì đóng ngăn kéo menu trên điện thoại
  useEffect(() => setDrawer(false), [location.pathname]);

  // bấm Esc để đóng ngăn kéo
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1');
      } catch {
        // trình duyệt chặn localStorage thì thôi, chỉ không nhớ được lựa chọn
      }
      return !value;
    });
  };

  const handleLogout = () => {
    logout();
    setDrawer(false);
    navigate('/login');
  };

  // gõ từ khóa rồi Enter thì sang trang Khám phá khóa học với ?q=
  const onSearch = (e) => {
    e.preventDefault();
    const q = keyword.trim();
    navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses');
  };

  return (
    <div className="flex min-h-screen">
      {/* menu cố định bên trái, chỉ hiện từ màn hình 1024px */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-white/[0.06] bg-slate-50/70 backdrop-blur-xl transition-[width] duration-300 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <SidebarContent collapsed={collapsed} user={user} onLogout={handleLogout} />
      </aside>

      {/* ngăn kéo menu trên điện thoại */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => setDrawer(false)} aria-hidden="true" />
          <aside className="relative h-full w-72 max-w-[85vw] animate-slide-in-left border-r border-white/[0.06] bg-slate-50" role="dialog" aria-modal="true" aria-label="Menu">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              className="absolute top-4 right-3 cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-slate-900"
              aria-label="Đóng menu"
            >
              <X size={20} aria-hidden="true" />
            </button>
            <SidebarContent collapsed={false} user={user} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-slate-50/70 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              className="cursor-pointer rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setDrawer(true)}
              aria-label="Mở menu"
              aria-expanded={drawer}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="hidden cursor-pointer rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:inline-flex"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            >
              {collapsed ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />}
            </button>

            <h2 className="truncate text-base font-semibold text-slate-800">{pageTitle(location.pathname)}</h2>

            <form onSubmit={onSearch} className="relative ml-auto w-full max-w-xs" role="search">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="input py-2 pl-9"
                placeholder="Tìm khóa học..."
                aria-label="Tìm khóa học"
              />
            </form>
          </div>
        </header>

        <main key={location.pathname} className="mx-auto w-full max-w-6xl flex-1 animate-fade-up px-4 py-8 sm:px-6">
          <Outlet />
        </main>

        <footer className="border-t border-white/[0.06] bg-slate-50/60 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
            <p className="flex items-center gap-2 font-medium text-slate-600">
              <GraduationCap size={16} className="text-teal-300" aria-hidden="true" />
              EduClass · Hệ thống Lớp học Trực tuyến
            </p>
            <p>Tiểu luận môn Lập trình Web (MERN Stack)</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
