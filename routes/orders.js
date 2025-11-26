// server/routes/orders.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// 1. Importar middleware de seguridad
const { protect } = require('../middleware/authMiddleware');

// 2. Middleware de Admin
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'No autorizado como admin' });
    }
};

// --- CREAR UN PEDIDO (Mesero) ---
router.post('/', async (req, res) => {
    try {
        const { mesa, items } = req.body;

        // Calcular el total en el servidor
        const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);

        const newOrder = await Order.create({
            mesa,
            items,
            total,
            status: 'pendiente'
        });

        // SOCKET: AVISAR A TODOS QUE HAY PEDIDO NUEVO
        // Esto hará que la cocina suene y actualice sin recargar
        if (req.io) {
            req.io.emit('server:update', { action: 'create', order: newOrder });
        }

        res.status(201).json(newOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear pedido', error });
    }
});

// --- VER PEDIDOS (Cocina / Admin) ---
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener pedidos' });
    }
});

// --- CAMBIAR ESTADO (Cocina) ---
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        // SOCKET: AVISAR QUE EL ESTADO CAMBIÓ
        if (req.io) {
            req.io.emit('server:update', { action: 'update', order });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar estado' });
    }
});

// --- ELIMINAR PEDIDO INDIVIDUAL ---
router.delete('/:id', async (req, res) => {
    try {
        await Order.findByIdAndDelete(req.params.id);

        // SOCKET: AVISAR QUE SE BORRÓ ALGO
        if (req.io) {
            req.io.emit('server:update', { action: 'delete', id: req.params.id });
        }

        res.json({ message: 'Pedido eliminado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar' });
    }
});

// --- ZONA DE PELIGRO: BORRAR TODO EL HISTORIAL ---
// Ahora sí funcionará porque 'protect' y 'admin' ya están definidos arriba
router.delete('/history/all', protect, admin, async (req, res) => {
    try {
        await Order.deleteMany({});

        // SOCKET: RECARGA MASIVA
        // Avisamos a todos los clientes para que limpien su pantalla
        if (req.io) {
            req.io.emit('server:update', { action: 'clear_all' });
        }

        res.json({ message: 'Historial completo eliminado.' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar historial.' });
    }
});

// --- ZONA DE PELIGRO: BORRAR POR FECHA ---
router.delete('/history/date/:date', protect, admin, async (req, res) => {
    try {
        const dateStr = req.params.date;
        const startDate = new Date(dateStr);
        const endDate = new Date(dateStr);
        endDate.setDate(endDate.getDate() + 1);

        const result = await Order.deleteMany({
            createdAt: {
                $gte: startDate,
                $lt: endDate
            }
        });

        // SOCKET: RECARGA MASIVA
        // Avisamos a todos los clientes para que actualicen su lista
        if (req.io) {
            req.io.emit('server:update', { action: 'clear_date' });
        }

        res.json({ message: `Se eliminaron ${result.deletedCount} pedidos del día ${dateStr}.` });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar por fecha.' });
    }
});

module.exports = router;