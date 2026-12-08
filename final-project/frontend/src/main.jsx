// main.jsx: punto de entrada del frontend. Monta React dentro de <div id="root"> de index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import AuthProvider from './context/AuthProvider.jsx';
import router from './router.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  // StrictMode: en desarrollo ayuda a detectar errores (por ejemplo, ejecuta los efectos dos veces)
  <StrictMode>
    {/* AuthProvider envuelve al router, así todas las páginas pueden usar useAuth() */}
    <AuthProvider>
      {/* RouterProvider pinta la página que corresponde a la URL actual */}
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
