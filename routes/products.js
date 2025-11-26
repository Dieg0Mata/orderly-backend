// routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware'); // Importamos al guardián

// --- OBTENER TODOS LOS PRODUCTOS (GET /api/products) ---
// Esta ruta es pública (o podrías protegerla también) para que el mesero cargue el menú
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener productos' });
    }
});

// --- CREAR UN PRODUCTO (POST /api/products) ---
// ¡Protegida! Solo usuarios con token pueden crear
router.post('/', protect, async (req, res) => {
    try {
        const { name, price, category } = req.body;

        const product = await Product.create({
            name,
            price,
            category
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear producto', error });
    }
});

// ACTUALIZAR PRODUCTO
router.put('/:id', protect, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar' });
    }
});

// --- BORRAR UN PRODUCTO (DELETE /api/products/:id) ---
router.delete('/:id', protect, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

        await product.deleteOne();
        res.json({ message: 'Producto eliminado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar' });
    }
});

module.exports = router;