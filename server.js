// server.js (Actualizado con Socket.io)
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http'); // 1. NUEVO: Importar módulo HTTP nativo
const { Server } = require('socket.io'); // 2. NUEVO: Importar Socket.io

// Importar rutas
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');

const app = express();

// 3. NUEVO: Crear el servidor HTTP usando Express
// Socket.io necesita esto porque no puede "vivir" directamente sobre app de Express
const server = http.createServer(app);

// 4. NUEVO: Configurar Socket.io
const io = new Server(server, {
    cors: {
        origin: "*", // Permite que cualquier frontend se conecte (útil para desarrollo)
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// 5. NUEVO: Middleware para compartir Socket.io con las rutas
// Esto hace que 'req.io' exista en tus archivos de rutas (como orders.js)
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Conexión DB
const URI = 'mongodb://localhost:27017/orderly';
mongoose.connect(URI)
    .then(() => console.log('✅ Base de datos conectada: Orderly'))
    .catch(err => console.error('❌ Error DB:', err));

// --- USAR RUTAS ---
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

// Evento de conexión (Opcional: solo para ver en la terminal si alguien entra)
io.on('connection', (socket) => {
    console.log('⚡ Cliente conectado al Socket:', socket.id);
});

// 6. IMPORTANTE: Cambiamos app.listen por server.listen
server.listen(PORT, () => {
    console.log(`🚀 Servidor (con Sockets) listo en http://localhost:${PORT}`);
});