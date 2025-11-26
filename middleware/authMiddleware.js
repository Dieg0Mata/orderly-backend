// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secreto_super_seguro';

const protect = (req, res, next) => {
    let token;

    // 1. Buscar el token en el encabezado (Authorization: Bearer <token>)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Obtenemos solo el código, quitando la palabra "Bearer "
            token = req.headers.authorization.split(' ')[1];

            // Verificamos si es válido
            const decoded = jwt.verify(token, JWT_SECRET);

            // Agregamos la info del usuario a la petición para usarla después
            req.user = decoded;

            next(); // ¡Pase usted!
        } catch (error) {
            res.status(401).json({ message: 'Token no válido, autorización denegada' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'No hay token, autorización denegada' });
    }
};

module.exports = { protect };