// tokenStorage.js: único sitio que lee y escribe la sesión en localStorage.
// localStorage guarda texto y sobrevive a recargar la página o cerrar el navegador.
// (Es accesible desde JavaScript, por eso es vulnerable a XSS; lo mitigan la caducidad
// del token y que React escapa el contenido que pinta.)

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

// Devuelve el JWT guardado, o null si no hay sesión
export const getToken = () => localStorage.getItem(TOKEN_KEY);

// Devuelve el usuario guardado como objeto (se guardó como texto JSON), o null
export const getStoredUser = () => {
  const storedUser = localStorage.getItem(USER_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
};

// Guarda la sesión tras el login o el registro
export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// Borra la sesión: esto ES el logout (el servidor no guarda sesiones, el JWT es stateless)
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
