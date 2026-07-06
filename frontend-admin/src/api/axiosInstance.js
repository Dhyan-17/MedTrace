import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true, // Needed for admin refresh tokens httpOnly cookie
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach admin access token ────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminAccessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: auto-refresh on 401 ────────────────────────────────
let isRefreshing = false;
let refreshQueue = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Use admin refresh endpoint instead of student refresh endpoint
    if (
      error.response?.status === 401 &&
      !original._retry &&
      original.url !== '/admin/auth/refresh'
    ) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshQueue.push((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/admin/auth/refresh');
        const newToken = data.data.accessToken;
        localStorage.setItem('adminAccessToken', newToken);

        refreshQueue.forEach((cb) => cb(newToken));
        refreshQueue = [];

        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        localStorage.removeItem('adminAccessToken');
        refreshQueue = [];
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const apiErr = error.response?.data || {
      success: false,
      message: 'Network error — please check connection',
      code: 'NETWORK_ERROR',
    };

    return Promise.reject(apiErr);
  }
);

export default api;
