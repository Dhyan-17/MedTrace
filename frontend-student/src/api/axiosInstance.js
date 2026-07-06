import axios from 'axios';

// Base URL from env — falls back to localhost for dev
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true, // Required for httpOnly refresh cookie
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach access token + degree prefix ──────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const degree = localStorage.getItem('degree')?.toLowerCase();
  if (
    degree &&
    config.url &&
    !config.url.startsWith('/auth/') &&
    !config.url.includes('/students/login') &&
    !config.url.includes('/students/signup')
  ) {
    const cleanUrl = config.url.startsWith('/') ? config.url : `/${config.url}`;
    if (!cleanUrl.startsWith(`/${degree}/`)) {
      config.url = `/${degree}${cleanUrl}`;
    }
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

    // Only attempt refresh on 401, not on the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !original._retry &&
      original.url !== '/auth/refresh'
    ) {
      if (isRefreshing) {
        // Queue request until refresh completes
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
        const { data } = await api.post('/auth/refresh');
        const newToken = data.data.accessToken;
        localStorage.setItem('accessToken', newToken);

        // Drain queued requests
        refreshQueue.forEach((cb) => cb(newToken));
        refreshQueue = [];

        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        // Refresh failed — clear auth state and redirect to login
        localStorage.removeItem('accessToken');
        refreshQueue = [];
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Format error consistently
    const apiErr = error.response?.data || {
      success: false,
      message: 'Network error — please check your connection',
      code: 'NETWORK_ERROR',
    };

    return Promise.reject(apiErr);
  }
);

export default api;
