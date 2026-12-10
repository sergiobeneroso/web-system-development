import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, saveToken } from './api.js';

// Las mismas reglas que valida el backend
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Página de login y de registro: es el mismo formulario, cambia según "mode"
export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // evita que el navegador recargue la página

    // Validación en el cliente antes de llamar a la API
    if (!EMAIL.test(email)) return setError('Enter a valid email');
    if (isLogin && !password) return setError('Enter your password');
    if (!isLogin && !PASSWORD.test(password)) {
      return setError('Password needs 8+ characters, an uppercase letter, a lowercase letter and a number');
    }

    setError('');
    setLoading(true);
    try {
      const { token } = await api(`/auth/${mode}`, 'POST', { email, password });
      saveToken(token);
      navigate('/');
    } catch (err) {
      setError(err.message); // p. ej. "Invalid email or password" o "Email already registered"
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h1>{isLogin ? 'Log in' : 'Create account'}</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? 'Loading...' : isLogin ? 'Log in' : 'Register'}</button>
      {isLogin ? (
        <p>No account? <Link to="/register">Register</Link></p>
      ) : (
        <p>Already registered? <Link to="/login">Log in</Link></p>
      )}
    </form>
  );
}
