// authRoutes.js: URLs of authentication, mounted at /api/auth in index.js.
import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authenticate.js';

const authRouter = Router();

// Public routes: anyone can register or log in
authRouter.post('/register', register);
authRouter.post('/login', login);

// Protected route: authenticate runs first and only calls getMe if the token is valid
authRouter.get('/me', authenticate, getMe);

export default authRouter;
