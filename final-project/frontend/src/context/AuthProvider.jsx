// AuthProvider.jsx: guarda el estado de la sesión y lo comparte con toda la app mediante AuthContext.
// Expone: user (o null), loading, login, register y logout.
import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { loginRequest, meRequest, registerRequest } from '../api/authService.js';
import { getToken, getStoredUser, saveSession, clearSession } from '../api/tokenStorage.js';

const AuthProvider = ({ children }) => {
  // Usuario logueado, o null si no hay sesión
  const [user, setUser] = useState(null);
  // true mientras se comprueba la sesión guardada (evita mandar a /login antes de tiempo).
  // Si no hay token no hay nada que comprobar, así que empieza directamente en false.
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Al cargar la app (el [] hace que se ejecute UNA sola vez, al montar el componente):
  // si hay un token guardado, se pregunta al backend (GET /api/auth/me) si sigue siendo válido.
  useEffect(() => {
    if (!getToken()) {
      return;
    }

    const restoreSession = async () => {
      try {
        // Token válido: se restaura la sesión sin volver a hacer login
        const currentUser = await meRequest();
        setUser(currentUser);
      } catch (error) {
        if (error.response?.status === 401) {
          // Token caducado o inválido: se borra y el usuario tendrá que iniciar sesión
          clearSession();
        } else {
          // El backend no responde (p. ej. está apagado): se usa el usuario guardado;
          // si el token no valiera, la primera petición daría 401
          setUser(getStoredUser());
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login: pide el token al backend, lo guarda y actualiza el estado.
  // Si el backend responde 401, axios lanza un error que gestiona la página de login.
  const login = async (identifier, password) => {
    const { token, user: loggedUser } = await loginRequest(identifier, password);
    saveSession(token, loggedUser);
    setUser(loggedUser);
  };

  // Registro: el backend devuelve también un token, así que el usuario queda logueado
  const register = async ({ username, email, password }) => {
    const { token, user: newUser } = await registerRequest({ username, email, password });
    saveSession(token, newUser);
    setUser(newUser);
  };

  // Logout: solo en el frontend (el servidor no guarda sesión, el JWT es stateless).
  // Se borra el token y se RECARGA la app en /login, igual que hace el interceptor del 401.
  // ¿Por qué no setUser(null) + navigate("/login")? Porque React pintaría primero "user = null"
  // en la página actual (React Router aplica la navegación como transición, de prioridad baja),
  // y ProtectedRoute redirigiría a /login guardando esa página en "from": el SIGUIENTE usuario
  // que entrase acabaría en una página del anterior ("workout not found").
  // Con la recarga no se toca el estado: la app arranca de cero, sin sesión ni datos del anterior.
  const logout = () => {
    clearSession();
    window.location.assign('/login');
  };

  // Todo lo que esté dentro de <AuthProvider> puede leer este valor con useAuth()
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
