// models/Product.js
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: {
        type: String,
        required: true,
        enum: ['comida', 'bebida', 'postre', 'otro'],
        default: 'comida'
    },
    image: { type: String } // Opcional: URL de la imagen
});

module.exports = mongoose.model('Product', ProductSchema);