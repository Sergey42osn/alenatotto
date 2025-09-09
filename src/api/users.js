/*import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const usersApi = {
  // Получить всех пользователей
  getUsers: () => api.get('/users'),
  
  // Получить пользователя по ID
  getUser: (id) => api.get(`/users/${id}`),
  
  // Создать пользователя
  createUser: (userData) => api.post('/users', userData),
  
  // Обновить пользователя
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  
  // Удалить пользователя
  deleteUser: (id) => api.delete(`/users/${id}`),
};

export default api;*/