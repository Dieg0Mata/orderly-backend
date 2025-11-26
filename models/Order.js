// models/Order.js
const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    mesa: { type: String, required: true },
    items: [
        {
            _id: String, // Guardamos el ID del producto por si acaso
            name: String,
            price: Number,
            qty: Number,
            note: String
        }
    ],
    total: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pendiente', 'preparando', 'listo', 'entregado'],
        default: 'pendiente'
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);