// router.jsx: mapa de URLs -> páginas (enrutado en el cliente: cambiar de página no recarga).
import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import WorkoutFormPage from './pages/WorkoutFormPage.jsx';
import WorkoutDetailPage from './pages/WorkoutDetailPage.jsx';

const router = createBrowserRouter([
  {
    // Ruta raíz: el Layout (cabecera) envuelve a todas las páginas hijas, que se pintan en su <Outlet />
    path: '/',
    element: <Layout />,
    // Si ninguna ruta coincide (404) o una página falla, se muestra esta página
    errorElement: <NotFoundPage />,
    children: [
      // Páginas públicas
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      {
        // Páginas protegidas: ProtectedRoute (sin path) las envuelve y manda a /login si no hay usuario
        element: <ProtectedRoute />,
        children: [
          { index: true, element: <DashboardPage /> }, // index = la propia ruta "/"
          { path: 'workouts/new', element: <WorkoutFormPage /> },
          { path: 'workouts/:id', element: <WorkoutDetailPage /> },
          // El mismo formulario sirve para crear y para editar
          { path: 'workouts/:id/edit', element: <WorkoutFormPage /> },
        ],
      },
    ],
  },
]);

export default router;
