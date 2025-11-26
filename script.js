// script.js

// NOTA: En tu server.js pusiste app.use('/api/auth', authRoutes);
// Por eso aquí la URL base debe terminar en /api/auth
const API_BASE_URL = 'http://127.0.0.1:5000/api/auth';

// --- UTILIDADES ---
const displayError = (containerId, message) => {
    const errorDiv = document.getElementById(containerId);
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    setTimeout(() => errorDiv.classList.add('hidden'), 5000);
};

const toggleLoadingState = (formId, isLoading) => {
    const form = document.getElementById(formId);
    const button = form.querySelector('button[type="submit"]');

    button.disabled = isLoading;
    button.textContent = isLoading ? 'Cargando...' : (formId === 'loginForm' ? 'Entrar' : 'Registrarse');

    // Deshabilitar inputs
    form.querySelectorAll('input').forEach(input => input.disabled = isLoading);
};

// --- LÓGICA DE REGISTRO ---
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    toggleLoadingState('registerForm', true);

    // Obtener valores
    const fullName = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    // Validación simple
    if (password !== confirmPassword) {
        toggleLoadingState('registerForm', false);
        return displayError('registerError', 'Las contraseñas no coinciden.');
    }

    try {
        // PETICIÓN AL BACKEND REAL
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName,
                email,
                password,
                role: 'admin' // Por ahora crearemos Admins por defecto para probar
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al registrar.');
        }

        // ÉXITO
        alert('¡Usuario registrado en MongoDB! Ahora inicia sesión.');

        // Opcional: Cambiar vista a Login automáticamente
        document.getElementById('showLoginLink').click();

    } catch (error) {
        console.error(error);
        displayError('registerError', error.message);
    } finally {
        toggleLoadingState('registerForm', false);
    }
});

// --- LÓGICA DE LOGIN ---
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    toggleLoadingState('loginForm', true);

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        // PETICIÓN AL BACKEND REAL
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Credenciales inválidas.');
        }

        // ÉXITO: Guardamos el token real
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userRole', data.role);
        localStorage.setItem('userName', data.fullName);

        alert(`Bienvenido ${data.fullName} (${data.role})`);

        // Redirigir según el rol (según tus archivos HTML)
        if (data.role === 'admin') window.location.href = 'admin.html';
        else if (data.role === 'cocinero') window.location.href = 'cocina.html';
        else window.location.href = 'mesero.html';

    } catch (error) {
        console.error(error);
        displayError('loginError', error.message);
    } finally {
        toggleLoadingState('loginForm', false);
    }
});


// --- 4. CONFIGURACIÓN DE VISTAS Y TOGGLES (copiado del Vanilla JS anterior) ---

document.addEventListener('DOMContentLoaded', () => {
    const loginContainer = document.getElementById('loginContainer');
    const registerContainer = document.getElementById('registerContainer');
    const bannerTitle = document.getElementById('bannerTitle');
    const bannerText = document.getElementById('bannerText');

    const switchView = (target) => {
        if (target === 'login') {
            loginContainer.classList.remove('hidden');
            registerContainer.classList.add('hidden');
            bannerTitle.textContent = "The easiest way to manage your restaurant.";
            bannerText.textContent = "Join the Orderly now!";
        } else {
            loginContainer.classList.add('hidden');
            registerContainer.classList.remove('hidden');
            bannerTitle.textContent = "Register now and streamline your ordering process.";
            bannerText.textContent = "Manage your restaurant efficiently with Orderly!";
        }
        // Limpiar errores al cambiar de vista
        document.getElementById('loginError').classList.add('hidden');
        document.getElementById('registerError').classList.add('hidden');
    };

    const setupPasswordToggle = () => {
        document.querySelectorAll('.password-toggle').forEach(toggle => {
            toggle.addEventListener('click', function () {
                const input = this.previousElementSibling;
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                this.textContent = isPassword ? 'visibility' : 'visibility_off';
            });
        });
    };

    switchView('login');
    setupPasswordToggle();

    document.getElementById('showRegisterLink').addEventListener('click', (e) => {
        e.preventDefault();
        switchView('register');
    });

    document.getElementById('showLoginLink').addEventListener('click', (e) => {
        e.preventDefault();
        switchView('login');
    });
});