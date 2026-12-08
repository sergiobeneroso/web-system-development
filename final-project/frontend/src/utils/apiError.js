// apiError.js: convierte un error de axios en datos fáciles de pintar en un formulario.
// El backend siempre responde los errores así:
//   { error: 'mensaje' }                                     (401, 404, 409, 500...)
//   { error: 'validation error', details: [{ field, message }] }   (400 de Zod)

// Mensaje general del error (para el aviso rojo encima del formulario)
export const getErrorMessage = (error) => {
  // Sin "response" = el backend no respondió (apagado, sin red, CORS...)
  if (!error.response) {
    return 'Cannot connect to the server. Please try again later.';
  }
  return error.response.data?.error || 'Something went wrong';
};

// Errores por campo del 400 de Zod, en el mismo formato que los validadores del frontend:
// [{ field: 'email', message: '...' }] -> { email: '...' }
// Si un campo trae varios errores (p. ej. la contraseña), se queda el PRIMERO, como el frontend.
export const getFieldErrors = (error) => {
  const details = error.response?.data?.details;
  if (!Array.isArray(details)) return {};

  const fieldErrors = {};
  for (const { field, message } of details) {
    if (!fieldErrors[field]) fieldErrors[field] = message;
  }
  return fieldErrors;
};
