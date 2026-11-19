import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to handle token from localStorage if cookie is blocked or in cross-domain
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tinyhome_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 Unauthorized on protected admin route
    if (error.response && error.response.status === 401) {
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        localStorage.removeItem('tinyhome_admin_token');
        // window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
