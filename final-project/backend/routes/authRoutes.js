// authRoutes.js: URLs de autenticación, montadas en /api/auth en index.js.
import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authenticate.js';

const authRouter = Router();

// Rutas públicas: cualquiera puede registrarse o iniciar sesión
authRouter.post('/register', register);
authRouter.post('/login', login);

// Ruta protegida: primero se ejecuta authenticate, y solo llama a getMe si el token es válido
authRouter.get('/me', authenticate, getMe);

export default authRouter;
