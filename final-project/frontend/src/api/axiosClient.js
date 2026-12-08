// axiosClient.js: instancia de axios que usan todos los servicios para hablar con el backend.
import axios from 'axios';
import { getToken } from './tokenStorage.js';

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

export default api;
