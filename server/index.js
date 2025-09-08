const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Настройка CORS для Socket.io и Express
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173", // URL вашего Vue-приложения
        methods: ["GET", "POST"]
    }
});

app.use(cors()); // Разрешаем запросы с любого origin (для разработки)
app.use(express.json()); // Чтобы сервер мог читать JSON из тела запросов

app.get('/api/services', (req, res) => {

    const data = [
        {
            "id": "1",
            "title": 'Первая услуга',
            "price": "1200.0"
        },
        {
            "id": "2",
            "title": '2 услуга',
            "price": "12.0"
        },
        {
            "id": "3",
            "title": '3 услуга',
            "price": "12325.0"
        }
    ];

    res.json(data);
});

// Простой тестовый REST API endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'Сервер работает! Ура!' });
});

// Обработка WebSocket соединений
io.on('connection', (socket) => {
    console.log('Пользователь подключился:', socket.id);

    socket.on('disconnect', () => {
        console.log('Пользователь отключился:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`Адрес API: http://localhost:${PORT}/api/test`);
});