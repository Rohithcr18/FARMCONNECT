import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/auth/change-password', passwordData);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  }
};

// Land API
export const landAPI = {
  getAllLands: async (params = {}) => {
    const response = await api.get('/lands', { params });
    return response.data;
  },

  getLandById: async (id) => {
    const response = await api.get(`/lands/${id}`);
    return response.data;
  },

  createLand: async (landData) => {
    const response = await api.post('/lands', landData);
    return response.data;
  },

  createLandWithImages: async (formData) => {
    const response = await api.post('/lands/with-images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  updateLand: async (id, landData) => {
    const response = await api.put(`/lands/${id}`, landData);
    return response.data;
  },

  deleteLand: async (id) => {
    const response = await api.delete(`/lands/${id}`);
    return response.data;
  },

  getUserLands: async (params = {}) => {
    const response = await api.get('/lands/user/my-lands', { params });
    return response.data;
  },

  toggleFavorite: async (landId) => {
    const response = await api.post(`/lands/${landId}/favorite`);
    return response.data;
  },

  getUserFavorites: async (params = {}) => {
    const response = await api.get('/lands/user/favorites', { params });
    return response.data;
  }
};

// Equipment API
export const equipmentAPI = {
  getAllEquipment: async (params = {}) => {
    const response = await api.get('/equipment', { params });
    return response.data;
  },

  getEquipmentById: async (id) => {
    const response = await api.get(`/equipment/${id}`);
    return response.data;
  },

  createEquipment: async (equipmentData) => {
    const response = await api.post('/equipment', equipmentData);
    return response.data;
  },

  createEquipmentWithImages: async (formData) => {
    const response = await api.post('/equipment/with-images', formData);
    return response.data;
  },

  updateEquipment: async (id, equipmentData) => {
    const response = await api.put(`/equipment/${id}`, equipmentData);
    return response.data;
  },

  deleteEquipment: async (id) => {
    const response = await api.delete(`/equipment/${id}`);
    return response.data;
  },

  getUserEquipment: async (params = {}) => {
    const response = await api.get('/equipment/user/my-equipment', { params });
    return response.data;
  }
};

// Contact API
export const contactAPI = {
  submitContactForm: async (contactData) => {
    const response = await api.post('/contact', contactData);
    return response.data;
  }
};

export default api;
