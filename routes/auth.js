// routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Clave secreta para firmar tokens (Idealmente iría en .env)
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_super_seguro';

// --- REGISTRO (POST /api/auth/register) ---
router.post('/register', async (req, res) => {
    try {
        console.log("📥 Recibiendo datos:", req.body);

        const { fullName, email, password, role } = req.body;

        // Verificar si ya existe
        const userExists = await User.findOne({ email });
        if (userExists) {
            console.log("⚠️ El usuario ya existe"); // <--- LOG
            return res.status(400).json({ message: 'El usuario ya existe' });
        }

        // Crear usuario
        const user = await User.create({ fullName, email, password, role });
        console.log("✅ Usuario creado en DB:", user._id); // <--- LOG

        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        res.status(201).json({ token, role: user.role });
    } catch (error) {
        console.error("❌ ERROR REAL DEL SERVIDOR:", error); // <--- ¡ESTO ES LO IMPORTANTE!
        res.status(500).json({ message: 'Error en el servidor', error: error.message });
    }
});

// --- LOGIN (POST /api/auth/login) ---
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Buscar usuario
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Credenciales inválidas' });

        // Verificar contraseña
        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ message: 'Credenciales inválidas' });

        // Crear token
        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, role: user.role, fullName: user.fullName });
    } catch (error) {
        res.status(500).json({ message: 'Error en el servidor', error });
    }
});

module.exports = router;