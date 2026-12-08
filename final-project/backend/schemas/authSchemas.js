// authSchemas.js: esquemas de Zod que validan el body de las peticiones de autenticación.
// Esta es la validación de SEGURIDAD: la del frontend se puede saltar con curl o Postman.
import { z } from 'zod';

// Reglas de la contraseña: mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número.
// Máximo 72 porque bcrypt solo usa los primeros 72 bytes de la contraseña.
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(72, 'Password must be at most 72 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// POST /api/auth/register
export const registerSchema = z.object({
  // trim() quita los espacios de los extremos; el máximo de 30 coincide con VARCHAR(30) en la base de datos
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters long')
    .max(30, 'Username must be at most 30 characters long'),
  // Los emails se guardan en minúsculas, así "Demo@Example.com" y "demo@example.com" son el mismo
  email: z.email('Email must be a valid email address').trim().toLowerCase().max(255),
  password: passwordSchema,
});

// POST /api/auth/login: "identifier" puede ser el username O el email
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
});
