// Layout.jsx: estructura común a todas las páginas (cabecera con navegación + contenido).
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout: borra la sesión (AuthProvider) y lleva al login
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app">
      <header className="header">
        {/* Link cambia de página SIN recargar (enrutado en el cliente) */}
        <Link to="/" className="brand">
          Workout Journal
        </Link>

        {/* La navegación cambia según haya sesión o no */}
        <nav className="nav">
          {user ? (
            <>
              <span className="nav-user">{user.username}</span>
              <button type="button" className="button button-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              {/* NavLink añade la clase "active" al enlace de la página actual */}
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>

      {/* Outlet es el hueco donde React Router pinta la página de la URL actual */}
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
