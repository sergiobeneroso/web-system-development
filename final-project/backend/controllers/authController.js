// authController.js: register, login and "who am I". Validates with Zod, calls the model
// and answers with the right HTTP status code.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { registerSchema, loginSchema } from '../schemas/authSchemas.js';
import { findUserByIdentifier, findUserById, createUser } from '../models/userModel.js';

// bcrypt cost: 2^10 rounds. Slow on purpose, so brute-forcing stolen hashes is expensive
const SALT_ROUNDS = 10;

// Creates a signed JWT. The payload ({ id, username }) is readable by anyone (it is only
// Base64), so it never contains the password. The signature with JWT_SECRET makes it
// impossible to modify without being detected. It expires after 1 hour.
const createToken = (user) => {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

// Turns Zod issues into a 400 response: first message + the list of fields that failed
const validationError = (res, zodError) => {
  return res.status(400).json({
    error: zodError.issues[0].message,
    details: zodError.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    // 1. Validate the body (safeParse does not throw: it returns success/data/error)
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    const { username, email, password } = result.data;

    // 2. Hash the password (bcrypt adds a random salt automatically)
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 3. Save the user and log them in directly by returning a token
    const user = await createUser({ username, email, passwordHash });
    res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    // 23505 = unique_violation in Postgres: the username or the email is already taken
    if (error.code === '23505') {
      const field = error.constraint === 'users_email_key' ? 'email' : 'username';
      return res.status(409).json({ error: `${field} already registered` });
    }
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    const { identifier, password } = result.data;

    // Find the user and compare the password with the stored hash.
    // If the user does not exist we skip compare (there is no hash to compare with).
    const user = await findUserByIdentifier(identifier);
    const passwordCorrect = user ? await bcrypt.compare(password, user.password_hash) : false;

    // Same generic message whether the user does not exist or the password is wrong,
    // so an attacker cannot find out which usernames exist
    if (!passwordCorrect) {
      return res.status(401).json({ error: 'invalid username/email or password' });
    }

    // Answer without password_hash
    res.status(200).json({
      token: createToken(user),
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me (protected: authenticate has already put the token data in req.user)
export const getMe = async (req, res, next) => {
  try {
    // The token may be valid but the user may have been deleted in the meantime
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'user no longer exists' });
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
