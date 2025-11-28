import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const adminApi = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Dashboard APIs
export const getDashboardStats = () => adminApi.get('/dashboard/stats');

// User Management APIs
export const getAllUsers = (params = {}) => adminApi.get('/users', { params });
export const banUnbanUser = (userId, action, reason) => 
  adminApi.put(`/users/${userId}/ban`, { action, reason });

// Land Management APIs
export const getAllLandsAdmin = (params = {}) => adminApi.get('/lands', { params });
export const approveLand = (landId, action, reason) => 
  adminApi.put(`/lands/${landId}/approve`, { action, reason });

// Equipment Management APIs
export const getAllEquipmentAdmin = (params = {}) => adminApi.get('/equipments', { params });
export const approveEquipment = (equipmentId, action, reason) => 
  adminApi.put(`/equipments/${equipmentId}/approve`, { action, reason });

// Crop AI Monitoring APIs
export const getCropLogs = (params = {}) => adminApi.get('/crops/logs', { params });

// Admin Logs APIs
export const getAdminLogs = (params = {}) => adminApi.get('/logs', { params });

export default adminApi;
