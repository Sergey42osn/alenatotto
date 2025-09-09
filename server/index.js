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

app.get('/api/users', (req, res) => {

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

app.get('/api/service/time', (req, res) => {

    const data = [
        {
            "id": "1",
            "title": 'Первая услуга',
            "price": "1200.0",
            "time": "10:00"
        },
        {
            "id": "2",
            "title": '2 услуга',
            "price": "12.0",
            "time": "12:00"
        },
        {
            "id": "3",
            "title": '3 услуга',
            "price": "12325.0",
            "time": "16:00"
        }
    ];

    res.json(data);
});

app.get('/api/service/available-times', (req, res) => {

    try {
        // Extract query parameters for filtering
        const { date, serviceId, duration } = req.query;

        // Validate required parameters
        if (!date) {
            return res.status(400).json({
                error: 'Date parameter is required',
                example: '/api/service/available-times?date=2024-01-15'
            });
        }

        // Here you would typically:
        // 1. Query your database for available time slots
        // 2. Apply business logic (working hours, appointments, etc.)
        // 3. Filter based on service duration if provided

        // Example response structure
        const availableTimes = {
            date: date,
            availableSlots: [
                "09:00", "09:30", "10:00", "10:30",
                "11:00", "14:00", "14:30", "15:00"
            ],
            serviceId: serviceId || 'default',
            duration: duration || 30
        };

        res.json({
            success: true,
            data: availableTimes
        });

    } catch (error) {
        console.error('Error fetching available times:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }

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