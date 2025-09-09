const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const pool = require('./database'); // Предполагается, что этот файл настроен

const app = express();
const server = http.createServer(app);

// Настройка CORS для Express
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json());

// Настройка CORS для Socket.io
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Получение всех пользователей
app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Получение пользователя по ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Создание нового пользователя
app.post('/api/users', async (req, res) => {
    try {
        const { name, email, phone, role } = req.body;
        
        // Валидация обязательных полей
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        const result = await pool.query(
            'INSERT INTO users (name, email, phone, role) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, phone, role || 'client']
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating user:', error);
        
        // Проверка на уникальность email
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Обновление пользователя
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, role } = req.body;
        
        const result = await pool.query(
            'UPDATE users SET name = $1, email = $2, phone = $3, role = $4 WHERE id = $5 RETURNING *',
            [name, email, phone, role, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Удаление пользователя
app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Поиск пользователей по имени или email
app.get('/api/users/search/:query', async (req, res) => {
    try {
        const { query } = req.params;
        const result = await pool.query(
            'SELECT * FROM users WHERE name ILIKE $1 OR email ILIKE $2 ORDER BY name',
            [`%${query}%`, `%${query}%`]
        );
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error searching users:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Остальные endpoint'ы (services, service/time, etc.)...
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
        const { date, serviceId, duration } = req.query;

        if (!date) {
            return res.status(400).json({
                error: 'Date parameter is required',
                example: '/api/service/available-times?date=2024-01-15'
            });
        }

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

app.get('/api/test', (req, res) => {
    res.json({ message: 'Сервер работает! Ура!' });
});

// WebSocket обработчики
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