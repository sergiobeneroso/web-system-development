// URL de la API: sale de .env.development o .env.production según cómo se arranque Vite
const API_URL = import.meta.env.VITE_API_URL;

// El token JWT se guarda en localStorage para que la sesión sobreviva a una recarga
export const getToken = () => localStorage.getItem('token');
export const saveToken = (token) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

// Hace una petición a la API con el token y devuelve el JSON.
// Si la API responde con error, lanza un Error con su mensaje para enseñarlo en pantalla.
export async function api(path, method = 'GET', body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Token caducado o inválido: cerramos la sesión y volvemos al login
  if (res.status === 401 && getToken()) {
    removeToken();
    window.location.assign('/login');
  }
  if (res.status === 204) return null; // DELETE no devuelve cuerpo
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
