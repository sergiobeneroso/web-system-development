// axiosClient.js: instancia de axios que usan todos los servicios para hablar con el backend.
import axios from 'axios';
import { getToken, clearSession } from './tokenStorage.js';

// baseURL viene de .env.development / .env.production, así que el código no cambia entre entornos.
// Con ella, api.get('/workouts') llama a http://localhost:3001/api/workouts.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor de PETICIÓN: se ejecuta antes de enviar cada petición.
// Si hay token guardado, añade la cabecera "Authorization: Bearer <token>" que espera
// el middleware authenticate del backend. Así ningún servicio tiene que acordarse de ponerla.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Rutas en las que un 401 NO significa "sesión caducada" sino "credenciales incorrectas":
// ese error lo tiene que pintar el formulario, no provocar un logout.
const AUTH_FORM_URLS = ['/auth/login', '/auth/register'];

// Interceptor de RESPUESTA: se ejecuta al recibir cada respuesta.
// - Primera función: respuesta correcta (2xx) -> se devuelve tal cual.
// - Segunda función: respuesta de error (4xx/5xx o sin respuesta).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isUnauthorized = error.response?.status === 401;
    const isAuthForm = AUTH_FORM_URLS.includes(error.config?.url);

    // 401 en cualquier otra petición = token caducado o inválido -> logout y al login.
    // Se usa window.location (recarga completa) porque este fichero no es un componente
    // y no puede usar useNavigate; al recargar, AuthProvider arranca sin sesión.
    if (isUnauthorized && !isAuthForm) {
      clearSession();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    // El error se sigue propagando, para que quien hizo la petición pueda gestionarlo
    return Promise.reject(error);
  }
);

export default api;
