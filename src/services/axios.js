// services/axios.js
import axios from 'axios';

// Создаем экземпляр axios с базовым URL
const api = axios.create({
  baseURL: 'http://localhost:3000', // Указываем адрес локального сервера
});

// Можно также добавить интерсепторы для автоматической подстановки JWT-токенов
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('user-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export { api };