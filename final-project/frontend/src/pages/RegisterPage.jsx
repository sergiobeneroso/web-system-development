// RegisterPage.jsx: formulario de registro. Al registrarse, el usuario queda logueado.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { validateRegister } from '../utils/validators.js';
import { getErrorMessage, getFieldErrors } from '../utils/apiError.js';

const RegisterPage = () => {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  // Formulario controlado: un objeto con los tres campos
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Si ya hay sesión, se va directamente al dashboard
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    // 1) Validación del frontend (mismas reglas que el Zod del backend)
    const errors = validateRegister(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // 2) Registro en el backend; devuelve un token, así que el usuario queda logueado
    setSubmitting(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (error) {
      // 409 -> "username/email already registered"; 400 -> errores por campo de Zod
      setServerError(getErrorMessage(error));
      setFieldErrors(getFieldErrors(error));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h1>Register</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="alert-error" role="alert">{serverError}</p>}

        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
          />
          {fieldErrors.username && <p className="field-error">{fieldErrors.username}</p>}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
          {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
          />
          {/* Pista visible de las reglas, para que el usuario no tenga que adivinarlas */}
          <p className="field-hint">At least 8 characters, with an uppercase letter, a lowercase letter and a number.</p>
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>

        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
};

export default RegisterPage;
