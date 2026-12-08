// workoutSchemas.js: esquema de Zod que valida el body al crear (POST) y editar (PUT) un entrenamiento.
import { z } from 'zod';

// El mismo esquema sirve para POST y PUT: PUT reemplaza el entrenamiento entero,
// así que exige los mismos campos que al crearlo.
// Los nombres de los campos coinciden con las columnas de la tabla (snake_case).
export const workoutSchema = z.object({
  // Obligatorio; el máximo de 100 coincide con VARCHAR(100)
  title: z
    .string('Title is required')
    .trim()
    .min(1, 'Title is required')
    .max(100, 'Title must be at most 100 characters long'),
  // Fecha en formato YYYY-MM-DD (z.iso.date() también comprueba que el día exista, p. ej. no 2026-02-30)
  workout_date: z.iso.date('Date must be a valid date in YYYY-MM-DD format'),
  // Opcional (puede faltar o ser null); si viene, entero positivo, igual que el CHECK de la tabla
  duration_min: z
    .number('Duration must be a number')
    .int('Duration must be a whole number of minutes')
    .positive('Duration must be greater than 0')
    .max(1440, 'Duration cannot be longer than a day')
    .nullable()
    .optional(),
  // Opcional; límite razonable para que no se envíen textos gigantes
  notes: z.string().trim().max(1000, 'Notes must be at most 1000 characters long').nullable().optional(),
});
