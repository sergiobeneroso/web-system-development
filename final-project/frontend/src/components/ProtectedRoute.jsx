// ProtectedRoute.jsx: ruta "envoltorio" que solo deja pasar a usuarios logueados.
// OJO: esto es solo experiencia de usuario. La seguridad de verdad está en el backend
// (middleware authenticate): aunque alguien se saltara esta comprobación, la API le daría 401.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mientras se restaura la sesión de localStorage todavía no sabemos si hay usuario
  if (loading) {
    return <p className="status">Loading...</p>;
  }

  // Sin usuario -> a /login. "replace" evita que "atrás" vuelva a la página protegida.
  // En "state" se guarda a dónde quería ir, para volver allí después del login.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Con usuario -> se pinta la página hija que corresponda a la URL
  return <Outlet />;
};

export default ProtectedRoute;
