import axios from 'axios';

let accessTokenMemory = null;
let refreshPromise = null;
let onUnauthorizedHandler = null;

export const setMemoryAccessToken = (token) => {
  accessTokenMemory = token || null;
};

export const getMemoryAccessToken = () => accessTokenMemory;

export const registerUnauthorizedHandler = (fn) => {
  onUnauthorizedHandler = fn;
};

const readCookie = (name) => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[2]) : null;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use(
  (config) => {
    if (accessTokenMemory) {
      config.headers.Authorization = `Bearer ${accessTokenMemory}`;
    }
    const csrfToken = readCookie('csrfToken');
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const shouldAttemptRefresh =
      status === 401 &&
      !originalRequest?._retry &&
      !AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              const newToken = res?.data?.accessToken || null;
              setMemoryAccessToken(newToken);
              return newToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const refreshedToken = await refreshPromise;
        if (refreshedToken) {
          originalRequest.headers.Authorization = `Bearer ${refreshedToken}`;
          return api(originalRequest);
        }
      } catch {
        setMemoryAccessToken(null);
        onUnauthorizedHandler?.();
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.details = error.response?.data?.details || null;
    return Promise.reject(normalizedError);
  }
);

export const healthService = {
  check: () => api.get('/health'),
};

export const createResourceService = (endpoint) => ({
  list: (params) => api.get(endpoint, { params }),
  getById: (id) => api.get(`${endpoint}/${id}`),
  create: (data) => api.post(endpoint, data),
  update: (id, data) => api.put(`${endpoint}/${id}`, data),
  remove: (id) => api.delete(`${endpoint}/${id}`),
});

export default api;
