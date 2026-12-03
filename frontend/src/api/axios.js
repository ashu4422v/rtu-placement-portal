import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://rtu-placement-portal.onrender.com/api',
});

// Request interceptor: localStorage se token nikal kar header mein lagata hai
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rtu_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: agar token expire/invalid (401) ho toh logout karke /login par bhejta hai
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('rtu_token');
      localStorage.removeItem('rtu_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;