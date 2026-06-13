import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle session expiry from third-party login detection
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && error.response?.data?.sessionExpired) {
      // Session was invalidated by another login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Show alert and redirect to login
      alert('Your session has been expired because your account was logged in from another device. Please log in again.');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;