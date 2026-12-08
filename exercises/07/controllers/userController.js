import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import { userSchema } from '../schemas/userSchema.js';

export const signUp = async (request, response) => {
  const result = userSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json({ error: result.error.issues[0].message });
  }

  const { username, password } = result.data;
  const existingUser = await userModel.getUserByUsername(username);
  if (existingUser) {
    return response.status(409).json({ error: 'username already taken' });
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const newUser = await userModel.createUser({ username, passwordHash });

  response.status(201).json({ id: newUser.id, username: newUser.username });
};

export const login = async (request, response) => {
  const { username, password } = request.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const user = await userModel.getUserByUsername(username);
  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(password, user.passwordHash);

  if (!(user && passwordCorrect)) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const userForToken = {
    username: user.username,
    id: user.id,
  };

  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 });

  response.status(200).json({ token, username: user.username });
};

export const getProfile = async (request, response) => {
  const user = await userModel.getUserById(request.user.id);
  if (!user) {
    return response.status(401).json({ error: 'token invalid' });
  }
  response.status(200).json({ id: user.id, username: user.username });
};
