import { Router } from 'express';
import { signUp, login, getProfile } from '../controllers/userController.js';
import { userExtractor } from '../middlewares/authMiddleware.js';

const userRouter = Router();

userRouter.post('/signup', signUp);
userRouter.post('/login', login);
userRouter.get('/profile', userExtractor, getProfile);

export default userRouter;
