// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['admin', 'mesero', 'cocinero'],
        default: 'mesero'
    }
});

// Antes de guardar, encriptamos la contraseña
UserSchema.pre('save', async function () { // 1. Quitamos 'next' de los paréntesis
    if (!this.isModified('password')) return; // 2. Solo hacemos return, sin next()

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // 3. Ya no llamamos a next() al final, Mongoose sabe que terminó porque la función es async
});

// Método para comparar contraseñas al hacer login
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);