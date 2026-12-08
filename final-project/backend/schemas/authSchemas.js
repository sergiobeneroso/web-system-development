// authSchemas.js: Zod schemas that validate the body of the auth requests.
// This is the SECURITY validation: the frontend one can be skipped with curl/Postman.
import { z } from 'zod';

// Password rules: min 8 characters, at least one uppercase, one lowercase and one number.
// Max 72 because bcrypt only uses the first 72 bytes of the password.
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(72, 'Password must be at most 72 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// POST /api/auth/register
export const registerSchema = z.object({
  // trim() removes surrounding spaces; max 30 matches VARCHAR(30) in the database
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters long')
    .max(30, 'Username must be at most 30 characters long'),
  // Emails are stored in lowercase so "Demo@Example.com" and "demo@example.com" are the same
  email: z.email('Email must be a valid email address').trim().toLowerCase().max(255),
  password: passwordSchema,
});

// POST /api/auth/login: "identifier" can be the username OR the email
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
});
