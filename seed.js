// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product'); // Asegúrate de que la ruta sea correcta

// Datos (El menú inicial)
const products = [
    { name: 'Flautas', price: 100, category: 'comida' },
    { name: 'Enchiladas', price: 100, category: 'comida' },
    { name: 'Gorditas', price: 90, category: 'comida' },
    { name: 'Tostadas', price: 90, category: 'comida' },
    { name: 'Tacos Dorados', price: 100, category: 'comida' },
    { name: 'Tacos Harina', price: 60, category: 'comida' },
    { name: 'Tacos Maiz', price: 50, category: 'comida' },
    { name: 'Hamburguesa Sencilla', price: 60, category: 'comida' },
    { name: 'Torta de Pierna', price: 65, category: 'comida' },
    { name: 'Papas a la Francesa', price: 45, category: 'comida' },
    { name: 'Refresco Vidrio', price: 25, category: 'bebida' },
    { name: 'Refresco Plastico', price: 25, category: 'bebida' },
    { name: 'Agua', price: 25, category: 'bebida' },
    { name: 'Fuze Tea', price: 25, category: 'bebida' },
    { name: 'Arroz con Leche', price: 30, category: 'postre' },
    { name: 'Obleas', price: 15, category: 'postre' }
];

// Conexión y Carga
const seedDB = async () => {
    try {
        // 1. Conectar a Mongo
        await mongoose.connect('mongodb://localhost:27017/orderly');
        console.log('✅ Conectado a MongoDB');

        // 2. Borrar productos viejos (para no duplicar si lo corres varias veces)
        await Product.deleteMany({});
        console.log('🧹 Productos anteriores eliminados');

        // 3. Insertar los nuevos
        await Product.insertMany(products);
        console.log('🍔 Menú inicial cargado exitosamente');

        // 4. Salir
        process.exit();
    } catch (error) {
        console.error('❌ Error al cargar datos:', error);
        process.exit(1);
    }
};

seedDB();