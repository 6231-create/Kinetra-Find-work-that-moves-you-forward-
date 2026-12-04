import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = localStorage.getItem('tb_token');
      if (hasToken && !error.config.url?.includes('/auth/login')) {
        localStorage.removeItem('tb_token');
        localStorage.removeItem('tb_user');
        window.dispatchEvent(new Event('tb:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  const backendOrigin = import.meta.env.VITE_BACKEND_ORIGIN || '';
  return `${backendOrigin}${filePath}`;
};

export default api;
