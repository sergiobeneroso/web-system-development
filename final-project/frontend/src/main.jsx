import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import AuthPage from './AuthPage.jsx';
import Dashboard from './Dashboard.jsx';
import { getToken } from './api.js';
import './index.css';

// Ruta protegida: si no hay token, redirige al login
const Protected = ({ children }) => (getToken() ? children : <Navigate to="/login" replace />);

// Rutas del cliente: cambian de página sin recargar
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* key: al cambiar entre login y registro, el formulario empieza vacío */}
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
