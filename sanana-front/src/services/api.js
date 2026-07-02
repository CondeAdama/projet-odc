import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur JWT : lit le token depuis localStorage 'user' ou 'token'
api.interceptors.request.use((config) => {
  let token = localStorage.getItem('token');
  if (!token) {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        token = JSON.parse(savedUser).token;
      } catch {
        // ignore parse errors
      }
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;