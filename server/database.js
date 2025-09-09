// database.js
const { Pool } = require('pg');
require('dotenv').config(); // Загружаем переменные окружения

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
    // Дополнительные настройки для production
    ...(process.env.NODE_ENV === 'production' && {
        ssl: {
            rejectUnauthorized: false
        }
    })
});

// Проверка соединения
pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Database connection error:', err);
});

// Функция для проверки соединения
const testConnection = async () => {
    try {
        const client = await pool.connect();
        console.log('Database connection test successful');
        client.release();
    } catch (error) {
        console.error('Database connection test failed:', error);
    }
};

// Тестируем соединение при старте
testConnection();

module.exports = pool;