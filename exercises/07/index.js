import express from 'express';
import userRouter from './routes/userRoutes.js';
import { unknownEndpoint } from './middlewares/unknownEndpointMiddleware.js';

const app = express();

app.use(express.json());

app.use('/', userRouter);

app.use(unknownEndpoint);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
