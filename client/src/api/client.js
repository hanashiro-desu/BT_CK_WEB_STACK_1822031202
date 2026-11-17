import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'oc_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

const api = axios.create({ baseURL: `${BASE}/api` });

// tự gắn token vào header mỗi lần gọi API
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext truyền hàm logout vào đây: token hết hạn hoặc tài khoản bị khóa thì tự đăng xuất
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
    const locked = status === 403 && /bị khóa/.test(error.response?.data?.message || '');
    if ((status === 401 || locked) && !isAuthCall) onUnauthorized();
    return Promise.reject(error);
  }
);

// lấy câu thông báo lỗi từ API để hiện lên toast
export const errMsg = (error) =>
  error.response?.data?.message || (error.request ? 'Không kết nối được tới máy chủ' : error.message);

// link đầy đủ tới file upload
export const fileHref = (fileUrl) => `${BASE}${fileUrl}`;

export default api;
