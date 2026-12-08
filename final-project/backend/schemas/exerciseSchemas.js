// exerciseSchemas.js: esquema de Zod que valida el body al crear (POST) y editar (PUT) un ejercicio.
import { z } from 'zod';

// El mismo esquema para POST y PUT (PUT reemplaza el ejercicio entero).
// Los límites coinciden con las restricciones de la tabla (NOT NULL, CHECK, NUMERIC(6,2)).
export const exerciseSchema = z.object({
  // Obligatorio; el máximo de 100 coincide con VARCHAR(100)
  name: z
    .string('Name is required')
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters long'),
  // Series: entero mayor que 0 (CHECK sets > 0)
  sets: z
    .number('Sets must be a number')
    .int('Sets must be a whole number')
    .positive('Sets must be greater than 0')
    .max(100, 'Sets must be at most 100'),
  // Repeticiones: entero mayor que 0 (CHECK reps > 0)
  reps: z
    .number('Reps must be a number')
    .int('Reps must be a whole number')
    .positive('Reps must be greater than 0')
    .max(1000, 'Reps must be at most 1000'),
  // Peso opcional (si falta se guarda 0 = peso corporal); NUMERIC(6,2) admite como máximo 9999.99
  weight_kg: z
    .number('Weight must be a number')
    .min(0, 'Weight cannot be negative')
    .max(9999.99, 'Weight must be at most 9999.99 kg')
    .optional(),
  // Opcional; límite razonable para que no se envíen textos gigantes
  notes: z.string().trim().max(1000, 'Notes must be at most 1000 characters long').nullable().optional(),
});
