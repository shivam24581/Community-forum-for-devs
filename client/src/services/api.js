// ============================================================
// client/src/services/api.js - Axios Instance + API Functions
// ============================================================

import axios from 'axios';

// Base URL from environment variable (set in .env)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create a configured Axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor ──────────────────────────────────────
// Automatically attach JWT token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('devsforumn_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ─────────────────────────────────────
// Handle global errors (e.g., expired token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage
      localStorage.removeItem('devsforumn_token');
      localStorage.removeItem('devsforumn_user');
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API Functions ───────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getMe: () => api.get('/api/auth/me'),
};

// ── Posts API Functions ──────────────────────────────────────
export const postsAPI = {
  getAll: (params) => api.get('/api/posts', { params }),
  getById: (id) => api.get(`/api/posts/${id}`),
  create: (formData) =>
    api.post('/api/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  upvote: (id) => api.put(`/api/posts/${id}/upvote`),
  delete: (id) => api.delete(`/api/posts/${id}`),
};

// ── Comments API Functions ───────────────────────────────────
export const commentsAPI = {
  getAll: (postId) => api.get(`/api/posts/${postId}/comments`),
  add: (postId, data) => api.post(`/api/posts/${postId}/comments`, data),
};

// ── Users API Functions ──────────────────────────────────────
export const usersAPI = {
  getProfile: (id) => api.get(`/api/users/${id}`),
  updateProfile: (data) => api.put('/api/users/profile', data),
};

export default api;
