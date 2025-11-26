// routes/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware'); // Asumiendo que exportaste { protect }

// Middleware extra para verificar que sea admin
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'No autorizado como admin' });
    }
};

// GET: Ver todos los usuarios
router.get('/', protect, admin, async (req, res) => {
    const users = await User.find({});
    res.json(users);
});

// DELETE: Borrar usuario
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'Usuario eliminado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar' });
    }
});

module.exports = router;