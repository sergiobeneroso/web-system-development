// LoginPage.jsx: formulario de inicio de sesión (username o email + contraseña).
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { validateLogin } from '../utils/validators.js';
import { getErrorMessage } from '../utils/apiError.js';

const LoginPage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Formulario CONTROLADO: el valor de cada input vive en el estado de React
  const [form, setForm] = useState({ identifier: '', password: '' });
  // Errores por campo (validación del frontend) y error general (respuesta del backend)
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  // true mientras se espera al backend: desactiva el botón para no enviar dos veces
  const [submitting, setSubmitting] = useState(false);

  // Página a la que volver tras el login: la que guardó ProtectedRoute en "state", o el dashboard
  const redirectTo = location.state?.from?.pathname || '/';

  // Si ya hay sesión, no tiene sentido ver el login
  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  // Un solo manejador para todos los inputs: usa el atributo "name" para saber qué campo cambia
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (event) => {
    // Evita que el navegador recargue la página al enviar el formulario
    event.preventDefault();
    setServerError('');

    // 1) Validación del frontend: si falla, no se llama a la API
    const errors = validateLogin(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // 2) Llamada al backend a través del AuthProvider
    setSubmitting(true);
    try {
      await login(form.identifier.trim(), form.password);
      // replace: el login no queda en el historial, así "atrás" no vuelve aquí
      navigate(redirectTo, { replace: true });
    } catch (error) {
      // 401 -> "invalid username/email or password"; sin backend -> mensaje de conexión
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h1>Login</h1>

      {/* noValidate desactiva la validación del navegador: usamos la nuestra */}
      <form className="form" onSubmit={handleSubmit} noValidate>
        {/* role="alert" hace que los lectores de pantalla lean el error al aparecer */}
        {serverError && <p className="alert-error" role="alert">{serverError}</p>}

        <div className="field">
          <label htmlFor="identifier">Username or email</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            value={form.identifier}
            onChange={handleChange}
          />
          {fieldErrors.identifier && <p className="field-error">{fieldErrors.identifier}</p>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
          />
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>

        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="auth-switch">
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </section>
  );
};

export default LoginPage;
