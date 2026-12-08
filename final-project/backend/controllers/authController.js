// authController.js: registro, login y "quién soy". Valida con Zod, llama al modelo
// y responde con el código HTTP adecuado.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { registerSchema, loginSchema } from '../schemas/authSchemas.js';
import { validationError } from '../utils/validation.js';
import { findUserByIdentifier, findUserById, createUser } from '../models/userModel.js';

// Coste de bcrypt: 2^10 rondas. Lento a propósito, para que probar contraseñas contra hashes robados salga caro
const SALT_ROUNDS = 10;

// Crea un JWT firmado. El payload ({ id, username }) lo puede leer cualquiera (solo está en
// Base64), así que nunca lleva la contraseña. La firma con JWT_SECRET hace imposible
// modificarlo sin que se note. Caduca a la hora.
const createToken = (user) => {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    // 1. Validar el body (safeParse no lanza excepciones: devuelve success/data/error)
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    const { username, email, password } = result.data;

    // 2. Hashear la contraseña (bcrypt añade una sal aleatoria automáticamente)
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 3. Guardar el usuario y dejarlo ya logueado devolviendo un token
    const user = await createUser({ username, email, passwordHash });
    res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    // 23505 = unique_violation en Postgres: el username o el email ya están en uso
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

    // Buscar el usuario y comparar la contraseña con el hash guardado.
    // Si el usuario no existe, no se llama a compare (no hay hash con el que comparar).
    const user = await findUserByIdentifier(identifier);
    const passwordCorrect = user ? await bcrypt.compare(password, user.password_hash) : false;

    // El mismo mensaje genérico tanto si el usuario no existe como si la contraseña es incorrecta,
    // para que un atacante no pueda averiguar qué usuarios existen
    if (!passwordCorrect) {
      return res.status(401).json({ error: 'invalid username/email or password' });
    }

    // Se responde sin password_hash
    res.status(200).json({
      token: createToken(user),
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me (protegida: authenticate ya ha puesto los datos del token en req.user)
export const getMe = async (req, res, next) => {
  try {
    // El token puede ser válido pero el usuario haber sido borrado mientras tanto
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'user no longer exists' });
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
