// validation.js: funciones de ayuda para validar que comparten todos los controladores.

// Convierte los issues de Zod en una respuesta 400: el primer mensaje + la lista de campos que fallaron
export const validationError = (res, zodError) => {
  return res.status(400).json({
    error: zodError.issues[0].message,
    details: zodError.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  });
};

// Convierte el :id de la URL (siempre llega como texto) en un número entero positivo.
// Devuelve null si no es válido (p. ej. "/api/workouts/abc"), y el controlador responde 400.
// Sin esto, Postgres lanzaría un error al comparar una columna INTEGER con "abc" y daría un 500.
export const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
};
