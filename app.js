/* app.js - Lógica conectada al Backend (MongoDB) y WebSockets */

const API_BASE_URL = 'http://localhost:5000/api';
let socket = null; // Variable para guardar la conexión Socket.io

// --- 1. INICIAR SOCKET (NUEVO) ---
// Esta función se llamará desde tus archivos HTML (mesero, cocina, admin)
function initSocket(onUpdateCallback) {
  // Verificamos si la librería de Socket.io se cargó en el HTML
  if (typeof io !== 'undefined') {
    // Conectar al servidor (backend)
    socket = io('http://localhost:5000');
    console.log("📡 Conectando a Socket.io...");

    // Escuchar el evento 'server:update' que configuramos en orders.js
    socket.on('server:update', (data) => {
      console.log("🔔 Actualización recibida:", data);

      // Ejecutar la función de actualización (ej: loadOrders)
      if (onUpdateCallback) {
        onUpdateCallback();

        // Opcional: Reproducir sonido si es un pedido nuevo (acción 'create')
        if (data.action === 'create') {
          const audio = document.getElementById('newOrderSound');
          if (audio) audio.play().catch(e => console.log("Audio bloqueado:", e));
        }
      }
    });
  } else {
    console.warn("⚠️ Librería Socket.io no encontrada. El tiempo real no funcionará.");
  }
}

// --- 2. HELPER FETCH (Peticiones HTTP seguras) ---
async function apiFetch(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('authToken');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });

    // Si el token expiró
    if (response.status === 401) {
      alert('Sesión expirada. Por favor ingresa de nuevo.');
      localStorage.clear();
      window.location.href = 'index.html';
      return null;
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error en el servidor');
    }

    return await response.json();
  } catch (error) {
    console.error("Error API:", error);
    return null;
  }
}

// --- 3. FUNCIONES DE GESTIÓN DE PEDIDOS (Compatibles con tu HTML) ---

// Obtener Pedidos (Para Cocina, Admin, Reportes)
async function getAllOrdersFromStorage() {
  const orders = await apiFetch('/orders'); // GET /api/orders
  return orders || [];
}

// Guardar Pedido (Para Mesero)
async function saveOrderToStorage(orderData) {
  const newOrder = await apiFetch('/orders', 'POST', orderData);
  if (newOrder) {
    // Mantenemos el signal local por si acaso, aunque el socket hará el trabajo pesado
    localStorage.setItem('pos_signal', Date.now().toString());
    return newOrder;
  }
}

// Actualizar Estado (Para Cocina y Admin)
async function setOrderStateAndNotify(id, newState) {
  const updated = await apiFetch(`/orders/${id}/status`, 'PUT', { status: newState });
  if (updated) {
    localStorage.setItem('pos_signal', Date.now().toString());
    // Recarga inmediata si estamos en la misma pestaña
    if (window.location.pathname.includes('cocina.html') && typeof renderKitchen === 'function') renderKitchen([updated]); // Hack rápido, idealmente recargar todo
    // Nota: Con sockets, la recarga será automática al recibir el evento
  }
}

// Eliminar Pedido (Para Admin)
async function removeOrderFromStorage(id) {
  if (!confirm("¿Eliminar pedido permanentemente?")) return;

  const res = await apiFetch(`/orders/${id}`, 'DELETE');
  if (res) {
    localStorage.setItem('pos_signal', Date.now().toString());
  }
}

// --- 4. FUNCIONES DE UTILIDAD ---

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function nowTime() {
  return new Date().toLocaleTimeString();
}

// Suscripción a eventos locales (Storage) - Mantenemos esto como respaldo
function subscribeToOrderUpdates(cb) {
  window.addEventListener('storage', (e) => {
    if (e.key === 'pos_signal') {
      cb();
    }
  });
}

// --- 5. SESIÓN Y NAVEGACIÓN ---

function logout() {
  if (confirm("¿Cerrar sesión?")) {
    localStorage.clear();
    window.location.href = 'index.html';
  }
}

// Renderizado dinámico del menú de navegación
document.addEventListener('DOMContentLoaded', () => {
  const navContainer = document.getElementById('navLinks');
  const role = localStorage.getItem('userRole');

  if (!navContainer) return;

  let html = '';

  if (role === 'admin') {
    html += `
          <a href="productos.html" style="margin-right:15px">🍔 Menú</a>
          <a href="usuarios.html" style="margin-right:15px">👥 Usuarios</a>
          <a href="mesero.html" style="margin-right:15px">Mesero</a>
          <a href="cocina.html" style="margin-right:15px">Cocina</a>
          <a href="reportes.html" style="margin-right:15px">Reportes</a>
      `;
  }

  // Botón de Salir para todos
  html += `
      <button onclick="logout()" class="btn btn-muted" style="margin-left: 15px; color: #dc2626; border: 1px solid #fca5a5;">
          Salir
      </button>
  `;

  navContainer.innerHTML = html;
});

// --- 6. EXPORTAR AL GLOBAL ---
window.getAllOrdersFromStorage = getAllOrdersFromStorage;
window.saveOrderToStorage = saveOrderToStorage;
window.setOrderStateAndNotify = setOrderStateAndNotify;
window.removeOrderFromStorage = removeOrderFromStorage;
window.subscribeToOrderUpdates = subscribeToOrderUpdates;
window.escapeHtml = escapeHtml;
window.logout = logout;
window.apiFetch = apiFetch;
window.initSocket = initSocket; // ¡Importante! Exportamos initSocket