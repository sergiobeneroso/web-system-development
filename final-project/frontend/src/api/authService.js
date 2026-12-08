// authService.js: llamadas a los endpoints de autenticación del backend.
// Los componentes no usan axios directamente: llaman a estas funciones.
import api from './axiosClient.js';

// POST /api/auth/login -> devuelve { token, user }
// axios lanza un error si la respuesta es 4xx o 5xx (p. ej. 401), que captura quien llama.
export const loginRequest = async (identifier, password) => {
  const response = await api.post('/auth/login', { identifier, password });
  return response.data;
};

// GET /api/auth/me -> devuelve el usuario del token (el interceptor añade la cabecera Authorization).
// Sirve para comprobar al cargar la app si el token guardado sigue siendo válido.
export const meRequest = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// POST /api/auth/register -> devuelve { token, user } (el usuario queda logueado al registrarse)
export const registerRequest = async ({ username, email, password }) => {
  const response = await api.post('/auth/register', { username, email, password });
  return response.data;
};
